/**
 * generate-mdx.mjs - SaSOT v2 Production Pipeline
 *
 * Fixes vs v1:
 * - Issue 1: Bounded depth resolution - no infinite loops on module namespace
 * - Issue 2: Union type synthesis - "string | object" instead of "any"
 * - Issue 3: Auto-discovery - finds experiments, devServer, watchOptions etc.
 * - Issue 4: Two-tier stubs - no silent gaps, missing descriptions get TODO files
 * - Issue 5: Three-tier coverage dashboard - T1/T2/T3 breakdown
 */

import fs   from 'fs/promises';
import path from 'path';
import {
  resolveRef,
  discoverNamespaces,
  getType,
  getDescription,
  getDefault,
  getEnum,
  isDeprecated,
} from './resolve-refs.mjs';
import { generateFullMDX, generateStubMDX } from './stub-generator.mjs';
import { getCommonErrors, buildAISummary }   from './common-errors.mjs';
import { CoverageTracker }                   from './coverage.mjs';
import { EXISTING_PAGES, CONFIRMED_GAPS }    from './existing-pages.mjs';
import {
  log, ok, fail, warn, info,
  section, divider, table, audit,
} from './logger.mjs';

// ── Load schema ────────────────────────────────────────────────────────────
divider();
log('SaSOT Pipeline v2 - Production Grade');
log('Schema-as-Source-of-Truth - MDX Generator');
divider();

const schemaRaw = await fs.readFile('./WebpackOptions.json', 'utf-8');
const schema    = JSON.parse(schemaRaw);
const coverage  = new CoverageTracker();

// ── Step 1: Auto-discover ALL namespaces ──────────────────────────────────
section('Namespace Discovery');

const { discovered, skipped: skippedNS } = discoverNamespaces(schema);

const realNS  = Object.keys(discovered).filter(k => !k.startsWith('__scalar__'));
const scalars = Object.keys(discovered).filter(k =>  k.startsWith('__scalar__'));

info(`Found ${realNS.length} namespaces - ${realNS.join(', ')}`);
info(`Found ${scalars.length} scalar options (mode, context, target, etc.)`);

if (skippedNS.length > 0) {
  warn(`Skipped ${skippedNS.length} namespaces`);
  skippedNS.forEach(s => {
    warn(`  skipped - ${s.key} - ${s.reason}`);
    coverage.recordSkipped(s.key, s.reason);
  });
}

// ── Step 2: Process each namespace ────────────────────────────────────────
await fs.mkdir('./output', { recursive: true });

for (const [namespace, properties] of Object.entries(discovered)) {
  if (!properties) continue;

  const nsName     = namespace.replace('__scalar__', '');
  const optionKeys = Object.keys(properties);

  section(`Processing - ${nsName} (${optionKeys.length} options)`);

  const nsDir = path.join('./output', nsName);
  await fs.mkdir(nsDir, { recursive: true });

  for (const [key, rawDef] of Object.entries(properties)) {
    const optionName = `${nsName}.${key}`;

    // Resolve $ref if top-level def is a reference
    const def = rawDef.$ref
      ? resolveRef(schema, rawDef.$ref)
      : rawDef;

    // Extract all metadata
    const type         = getType(schema, def);
    const description  = getDescription(def);
    const defaultVal   = getDefault(def);
    const enumVals     = getEnum(def);
    const deprecated   = isDeprecated(def);
    const isTruncated  = !!def._truncated;
    const isCircular   = !!def._circular;
    const commonErrors = getCommonErrors(nsName, key, type);
    const aiSummary    = buildAISummary(nsName, key, description, type, defaultVal);

    const meta = {
      type, description, defaultVal, enumVals,
      commonErrors, aiSummary,
      truncated: isTruncated,
      circular:  isCircular,
    };

    try {
      let mdx;
      let isStub = false;

      if (isCircular) {
        // Circular ref - generate stub, log clearly
        mdx    = generateStubMDX(nsName, key, def, meta);
        isStub = true;
        warn(`  [circular]  ${optionName}`);

      } else if (isTruncated) {
        // Too deep to resolve - generate stub with complexity note
        mdx    = generateStubMDX(nsName, key, def, meta);
        isStub = true;
        warn(`  [complex]   ${optionName} - depth exceeded MAX_DEPTH`);

      } else if (!description) {
        // Fix for Issue 4 - no description in schema - generate stub not silence
        mdx    = generateStubMDX(nsName, key, def, meta);
        isStub = true;
        warn(`  [no-desc]   ${optionName} - stub generated, needs human authoring`);

      } else {
        // Full auto-generated MDX page
        mdx = generateFullMDX(nsName, key, def, meta);
        ok(`  [generated] ${optionName}`);
      }

      await fs.writeFile(
        path.join(nsDir, `${key}.mdx`),
        mdx,
        'utf-8'
      );

      // Determine tier based on real-world doc existence
      let tier;
      if (EXISTING_PAGES.has(optionName)) {
        tier = 1;  // human-enriched page exists on webpack.js.org
      } else if (CONFIRMED_GAPS.has(optionName)) {
        tier = 3;  // confirmed gap - in schema, no page anywhere
      } else {
        tier = 2;  // auto-generated - needs human enrichment
      }

      coverage.record(optionName, tier, {
        type,
        hasDesc:   !!description,
        stub:      isStub,
        truncated: isTruncated,
        circular:  isCircular,
      });

    } catch (err) {
      fail(`  [error]     ${optionName} - ${err.message}`);
      coverage.record(optionName, 3, {
        type,
        hasDesc: false,
        stub:    false,
      });
    }
  }
}

// ── Step 3: Coverage report ────────────────────────────────────────────────
section('Coverage Report');
await coverage.generateReport('./output/COVERAGE_REPORT.md');

// ── Step 4: Final summary ──────────────────────────────────────────────────
const s     = coverage.stats;
const total = s.total || 1;

divider();
log('SaSOT v2 Pipeline Complete');
divider();
table([
  ['Namespaces discovered',   String(realNS.length)],
  ['Total options processed', String(s.total)],
  [''],
  ['Tier 2 auto-generated',   `${s.tier2} (${((s.tier2/total)*100).toFixed(1)}%)`],
  ['Tier 3 undocumented',     `${s.tier3} (${((s.tier3/total)*100).toFixed(1)}%)`],
  [''],
  ['Stubs (need description)', String(s.stubs)],
  ['Complex (truncated)',      String(s.truncated)],
  ['Circular refs',            String(s.circular)],
  ['Namespaces skipped',       String(s.skipped)],
]);
divider();
log('Coverage report -> ./output/COVERAGE_REPORT.md');
divider();