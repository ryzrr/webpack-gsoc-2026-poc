# webpack GSoC 2026 - Living Documentation PoC

**Author:** Nikhil Kumar Rajak ([@ryzrr](https://github.com/ryzrr))  
**Project:** webpack: New Documentation Website  
**Mentors:** Claudio Wunder · Aviv Keller · Sebastian Beltran · Even Stensberg · Nitin Kumar · Alexander Akait

This repository contains three standalone proof-of-concepts validating
the core infrastructure proposed in my GSoC 2026 application.

---

## Project 1 - SaSOT CLI (Schema → MDX Pipeline)
**Path:** `/project-1-sasot-cli`

Reads `WebpackOptions.json` - webpack's own runtime validation schema -
and auto-generates structured MDX documentation with typed frontmatter,
AI-optimised summaries, and common-error annotations.

*Note: This project is split into two versions to demonstrate architectural scaling:*
- **`v1-basic`**: The initial prototype. Proved MDX generation is possible but struggled with Webpack's deep circular references.
- **`v2-production`**: The architecturally sound, production-grade pipeline. Features bounded depth resolution, dynamic namespace discovery, and a true three-tier coverage dashboard.

```bash
# Run the production-grade pipeline
cd project-1-sasot-cli/v2-production && npm install && npm run generate
```

**What it proves:**
- `WebpackOptions.json` can be the documentation ground truth
- $ref resolution works including deeply structured circular reference detection (`MAX_DEPTH`)
- Three-tier coverage report shows exactly which options are completely undocumented
- Output MDX utilizes a Two-Tier Authoring Model (Full Pages vs Todo Stubs) ready to slot indirectly into webpack.js.org

---

## Project 2 - DocKit Integrity Plugin (Tapable Dead-Link Checker)
**Path:** `/project-2-doc-integrity`

A native webpack plugin using `compilation.hooks.processAssets` 
to audit internal documentation links and fail the CI build if 
dead links are found.
```bash
cd project-2-doc-integrity && npm install && npm run check
```

**What it proves:**
- Tapable plugin architecture (apply, hooks, WebpackError)
- Can be deployed to webpack/webpack, webpack-cli, webpack-dev-server
- Build fails with specific error messages pointing to the broken link

---

## Project 3 - AJV Config Playground
**Path:** `/project-3-ajv-playground`

Validates webpack configs against `WebpackOptions.json` in real-time,
producing human-readable errors with direct documentation links.
In production this runs via WASM inside a Monaco Editor - 48KB gzipped,
zero backend required.
```bash
cd project-3-ajv-playground && npm install && npm run demo
```

**What it proves:**
- AJV + WebpackOptions.json schema validation is feasible client-side
- Error messages can be enriched with doc links and common mistake hints
- The same schema pipeline from Project 1 powers in-browser validation

---

## Architecture - How These Three Connect
```
WebpackOptions.json (webpack's ground truth)
        │
        ▼
[Project 1] SaSOT CLI
  → Generates MDX pages with typed frontmatter
  → Powers the AI-native metadata (ai_summary, common_errors)
  → Feeds the llms.txt endpoint
        │
        ▼
[Project 2] DocKit Integrity Plugin
  → Validates generated MDX pages for dead internal links
  → Runs in webpack/webpack CI on every PR
  → Fails builds before broken docs reach production
        │
        ▼  
[Project 3] AJV Playground
  → Same schema, now running in the browser
  → Real-time config validation for users
  → Monaco Editor integration in production (WASM)
```