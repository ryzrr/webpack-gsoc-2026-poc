/**
 * Resolves $ref chains in WebpackOptions.json
 * This is the hardest part - circular refs must be detected
 */
export function resolveRef(schema, ref, visited = new Set()) {
  if (!ref.startsWith('#/')) return {};
  
  const path = ref.replace('#/', '').split('/');
  let current = schema;
  
  for (const key of path) {
    if (!current[key]) return {};
    current = current[key];
  }
  
  // Circular ref guard
  if (current.$ref) {
    if (visited.has(current.$ref)) return {};
    visited.add(current.$ref);
    return resolveRef(schema, current.$ref, visited);
  }
  
  return current;
}

export function getType(schema, def) {
  if (!def) return 'any';
  
  if (def.type) return Array.isArray(def.type) ? def.type.join(' | ') : def.type;
  
  if (def.oneOf || def.anyOf) {
    const variants = (def.oneOf || def.anyOf)
      .map(v => {
        if (v.$ref) {
          const resolved = resolveRef(schema, v.$ref);
          return getType(schema, resolved);
        }
        return v.type || 'any';
      })
      .filter((v, i, a) => a.indexOf(v) === i) // dedupe
      .filter(v => v !== 'any');
    return variants.length ? variants.join(' | ') : 'any';
  }
  
  if (def.$ref) {
    const resolved = resolveRef(schema, def.$ref);
    return getType(schema, resolved);
  }
  
  return 'any';
}

export function getDescription(def) {
  return def?.description?.replace(/\n/g, ' ').trim() || 'No description available.';
}

export function getDefault(def) {
  if (def?.default !== undefined) return JSON.stringify(def.default);
  return 'undefined';
}

export function getEnum(def) {
  if (def?.enum) return def.enum.map(v => JSON.stringify(v)).join(' | ');
  return null;
}