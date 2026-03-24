/**
 * resolve-refs.mjs
 *
 * Production-grade $ref resolver for WebpackOptions.json
 *
 * Fixes vs v1:
 * - Issue 1: Bounded depth (MAX_DEPTH = 5) - no more infinite loops
 * - Issue 2: Union type synthesis - produces "string | object" not "any"
 * - Issue 3: Auto-discovery of all namespaces via discoverNamespaces()
 */

import { warn, fail } from './logger.mjs';

const MAX_DEPTH = 5;

// ── CORE RESOLVER ──────────────────────────────────────────────────────────
export function resolveRef(schema, ref, visited = new Set(), depth = 0) {
  if (!ref || !ref.startsWith('#/')) return {};

  // Fix for Issue 1 - hard depth cap
  if (depth > MAX_DEPTH) {
    return {
      type: 'object',
      description: 'Complex nested type - see WebpackOptions.json for full definition.',
      _truncated: true,
      _depth: depth,
    };
  }

  // Circular ref guard
  if (visited.has(ref)) {
    return {
      type: 'circular',
      description: `Circular reference at ${ref}`,
      _circular: true,
    };
  }

  // Navigate schema path
  const parts = ref.replace('#/', '').split('/');
  let current = schema;

  for (const part of parts) {
    if (current[part] === undefined) {
      return {
        type: 'unknown',
        description: `Schema path not found - ${ref}`,
        _missing: true,
      };
    }
    current = current[part];
  }

  // Recurse if node is itself a $ref
  if (current.$ref) {
    const next = new Set(visited);
    next.add(ref);
    return resolveRef(schema, current.$ref, next, depth + 1);
  }

  return current;
}

// ── NAMESPACE DISCOVERY ────────────────────────────────────────────────────
// Fix for Issue 3 - auto-discover ALL namespaces from schema.properties
// instead of hardcoding "output", "resolve", "optimization"
export function discoverNamespaces(schema) {
  const topLevel  = schema.properties || {};
  const discovered = {};
  const skipped   = [];

  for (const [key, def] of Object.entries(topLevel)) {
    try {
      const resolved = def.$ref
        ? resolveRef(schema, def.$ref)
        : def;

      const unwrapped = unwrapOneOf(schema, resolved);

      if (unwrapped.properties) {
        // Full namespace with sub-options
        discovered[key] = unwrapped.properties;

      } else if (unwrapped._truncated || unwrapped._circular || unwrapped._missing) {
        skipped.push({
          key,
          reason: unwrapped.description || 'Could not resolve',
        });

      } else {
        // Scalar top-level option - treat as its own single-option namespace
        discovered[`__scalar__${key}`] = { [key]: def };
      }
    } catch (err) {
      skipped.push({ key, reason: err.message });
    }
  }

  return { discovered, skipped };
}

function unwrapOneOf(schema, def) {
  if (def.properties) return def;

  const variants = def.oneOf || def.anyOf || [];
  for (const variant of variants) {
    const resolved = variant.$ref
      ? resolveRef(schema, variant.$ref)
      : variant;
    if (resolved.properties) return resolved;
  }

  return def;
}

// ── TYPE EXTRACTOR ─────────────────────────────────────────────────────────
// Fix for Issue 2 - synthesise union types instead of returning "any"
export function getType(schema, def, depth = 0) {
  if (!def) return 'any';
  if (depth > 3) return 'ComplexType';

  if (def.type) {
    return Array.isArray(def.type)
      ? def.type.join(' | ')
      : def.type;
  }

  if (def.$ref) {
    const resolved = resolveRef(schema, def.$ref);
    if (resolved._truncated) return 'ComplexType';
    if (resolved._circular)  return 'circular';
    return getType(schema, resolved, depth + 1);
  }

  if (def.oneOf || def.anyOf) {
    return synthesiseUnion(schema, def.oneOf || def.anyOf, depth);
  }

  if (def.items) {
    const inner = getType(schema, def.items, depth + 1);
    return `Array<${inner}>`;
  }

  if (def.properties) return 'object';

  return 'any';
}

function synthesiseUnion(schema, variants, depth) {
  const types = variants
    .map(v => {
      const resolved = v.$ref ? resolveRef(schema, v.$ref) : v;
      if (resolved._truncated || resolved._circular) return null;
      if (resolved.instanceof) return resolved.instanceof;
      if (resolved.properties) return 'object';
      if (resolved.items)      return 'array';
      return getType(schema, resolved, depth + 1);
    })
    .filter(Boolean)
    .filter(t => t !== 'any' && t !== 'ComplexType')
    .filter((v, i, a) => a.indexOf(v) === i);

  return types.length ? types.join(' | ') : 'any';
}

// ── FIELD HELPERS ──────────────────────────────────────────────────────────
export function getDescription(def) {
  if (!def) return null;
  const raw = def.description || def.title || null;
  if (!raw) return null;
  return raw.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
}

export function getDefault(def) {
  if (!def || def.default === undefined) return undefined;
  return def.default;
}

export function getEnum(def) {
  if (!def?.enum) return null;
  return def.enum;
}

export function isDeprecated(def) {
  if (!def) return false;
  const desc = (def.description || '').toLowerCase();
  return desc.includes('deprecated') ||
         desc.includes('use instead') ||
         !!def.deprecated;
}