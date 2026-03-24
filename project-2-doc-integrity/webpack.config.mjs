import path from 'path';
import { fileURLToPath } from 'url';
import { DocKitIntegrityPlugin } from './src/DocKitIntegrityPlugin.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  mode: 'development',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
  },
  plugins: [
    new DocKitIntegrityPlugin({
      docsDir: './docs-mock',
      verbose: true,
    })
  ],
  // Suppress unrelated webpack output so the plugin output is clear
  stats: 'errors-only',
  infrastructureLogging: { level: 'none' },
};