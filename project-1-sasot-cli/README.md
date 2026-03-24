# SaSOT Pipeline - Two Versions

## Version 1 - Initial Prototype (`/v1-basic`)

Built to validate the core concept: can WebpackOptions.json 
generate MDX documentation automatically?

**Result:** Yes - 100% coverage across 3 hardcoded namespaces.

**Limitations discovered after building it:**

| Issue | Impact |
|-------|--------|
| Hardcoded namespace paths | Misses experiments, devServer, watchOptions |
| No circular ref handling | Crashes on module namespace |
| oneOf resolves to "any" | Type info lost for union options |
| Silently skips no-description options | Creates invisible documentation gaps |
| Binary pass/fail coverage | Can't distinguish human vs auto-generated pages |

## Version 2 - Production Grade (`/v2-production`)

Rebuilt to fix all 5 issues found in v1.

| Fix | Solution |
|-----|---------|
| Auto-discovery | discoverNamespaces() scans schema.properties |
| Circular refs | Bounded depth (MAX_DEPTH=5) + truncation flag |
| Union types | synthesiseUnionType() - produces "string \| object" |
| Missing descriptions | Two-tier stub system with TODO markers |
| Coverage | Three-tier dashboard: human / auto / missing |

## Run Both

```bash
# See what v1 produces
cd v1-basic && npm install && npm run generate

# See what v2 fixes
cd ../v2-production && npm install && npm run generate

# Compare the coverage reports
diff v1-basic/output/COVERAGE_REPORT.md v2-production/output/COVERAGE_REPORT.md
```
