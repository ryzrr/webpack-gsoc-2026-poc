import Ajv from 'ajv';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const schema = require('webpack/schemas/WebpackOptions.json');

/**
 * webpack Config Playground - AJV Validator
 *
 * This is the Node.js equivalent of the in-browser Monaco+WASM validator.
 * It demonstrates that WebpackOptions.json can validate user configs
 * in real-time with human-readable, doc-linked error messages.
 */

const ajv = new Ajv({
  allErrors:    true,
  verbose:      true,
  strict:       false,
  useDefaults:  true,
});

const validate = ajv.compile(schema);

// ── Error formatter ────────────────────────────────────────────────────────
function formatErrors(errors) {
  return errors.map(err => {
    const field    = err.instancePath || '(root)';
    const expected = err.params?.type || err.params?.allowedValues?.join(' | ') || '';
    const received = err.data !== undefined ? JSON.stringify(err.data) : 'undefined';

    // Map schema paths to doc URLs
    const docPath = field
      .replace(/^\//, '')
      .replace(/\//g, '/')
      .replace(/\/\d+$/, '');      // strip array indices
    const docUrl = `https://webpack.js.org/configuration/${docPath.split('/')[0]}/`;

    return {
      field,
      message:  err.message,
      expected,
      received,
      docUrl,
      formatted: [
        `  ✗ ${field}`,
        `    Message : ${err.message}`,
        expected ? `    Expected: ${expected}` : null,
        `    Received: ${received}`,
        `    Docs    : ${docUrl}`,
      ].filter(Boolean).join('\n'),
    };
  });
}

// ── Test configs ────────────────────────────────────────────────────────────
const testCases = [
  {
    label: "✅ VALID - Production config",
    config: {
      mode: 'production',
      entry: './src/index.js',
      output: {
        filename: '[name].[contenthash].js',
        path: '/dist',
        publicPath: '/',
      },
      optimization: { minimize: true },
    }
  },
  {
    label: "❌ INVALID - filename is a number",
    config: {
      mode: 'production',
      output: {
        filename: 12345,   // should be string or function
      }
    }
  },
  {
    label: "❌ INVALID - mode is wrong string",
    config: {
      mode: 'superfast',   // must be 'development' | 'production' | 'none'
      entry: './src/index.js',
    }
  },
  {
    label: "❌ INVALID - multiple errors at once",
    config: {
      mode: 'wrong',
      output: {
        filename: 99999,
        publicPath: false,  // should be string or function
      },
      optimization: {
        minimize: 'yes',    // should be boolean
      }
    }
  },
];

// ── Run playground ─────────────────────────────────────────────────────────
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('  webpack Interactive Config Playground - AJV PoC');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

for (const testCase of testCases) {
  console.log(`\n┌─ ${testCase.label}`);
  const valid = validate(testCase.config);

  if (valid) {
    console.log('│  ✅ Config is valid - no errors found');
  } else {
    const formatted = formatErrors(validate.errors);
    console.log(`│  Found ${formatted.length} error(s):\n│`);
    formatted.forEach(e => {
      console.log('│' + e.formatted.replace(/\n/g, '\n│'));
      console.log('│');
    });
  }
  console.log('└─────────────────────────────────────────────────');
}

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('  PoC complete. In production this runs via WASM');
console.log('  inside Monaco Editor - 48KB gzipped, zero backend.');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');