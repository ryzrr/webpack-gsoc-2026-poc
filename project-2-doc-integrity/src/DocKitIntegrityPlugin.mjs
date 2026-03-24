import fs from 'fs';
import path from 'path';

/**
 * DocKitIntegrityPlugin
 *
 * A Webpack plugin that hooks into the compilation lifecycle to validate
 * internal documentation links. Fails the build if dead links are found.
 *
 * This demonstrates:
 *  1. Writing a proper Tapable plugin (apply + hooks pattern)
 *  2. Using compilation.hooks.processAssets at the SUMMARIZE stage
 *  3. Pushing WebpackErrors to fail CI/CD pipelines
 *  4. The kind of infrastructure needed for webpack-doc-kit
 */
export class DocKitIntegrityPlugin {
  constructor(options = {}) {
    this.options = {
      docsDir: options.docsDir || './docs-mock',
      extensions: options.extensions || ['.mdx', '.md'],
      verbose: options.verbose ?? true,
      ...options,
    };
    this.pluginName = 'DocKitIntegrityPlugin';
  }

  apply(compiler) {
    // Hook 1: Notify when plugin initialises
    compiler.hooks.environment.tap(this.pluginName, () => {
      console.log(`\n[Plugin] ${this.pluginName} initialised`);
      console.log(`   Watching docs: ${path.resolve(this.options.docsDir)}\n`);
    });

    // Hook 2: Run integrity check after assets are processed
    compiler.hooks.compilation.tap(this.pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: this.pluginName,
          // SUMMARIZE runs after all assets are generated - perfect for validation
          stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE,
        },
        () => {
          console.log(`[Audit] ${this.pluginName}: Starting documentation link audit...\n`);

          const results = this.auditDocLinks();

          if (results.broken.length === 0) {
            console.log(`✔ ${this.pluginName}: All ${results.total} links are valid.\n`);
            return;
          }

          // Push errors to compilation - this fails the webpack build
          for (const broken of results.broken) {
            const error = new compiler.webpack.WebpackError(
              `\n[${this.pluginName}] Dead link detected!\n` +
              `  File  : ${broken.file}\n` +
              `  Link  : ${broken.link}\n` +
              `  Reason: No document found at this path\n`
            );
            compilation.errors.push(error);
          }

          console.log(
            `✖ ${this.pluginName}: Found ${results.broken.length} dead link(s) ` +
            `out of ${results.total} total links.\n`
          );
        }
      );
    });

    // Hook 3: Summary report at end of compilation
    compiler.hooks.done.tap(this.pluginName, (stats) => {
      if (stats.hasErrors()) {
        console.log(`\nFATAL: Build failed - fix dead documentation links before deploying.\n`);
      } else {
        console.log(`\n✔ ${this.pluginName}: Documentation integrity verified.\n`);
      }
    });
  }

  // ── Core audit logic ────────────────────────────────────────────────────
  auditDocLinks() {
    const docsDir  = path.resolve(this.options.docsDir);
    const allFiles = this.getAllDocFiles(docsDir);
    const results  = { total: 0, valid: 0, broken: [] };

    // Build a set of all known valid paths for O(1) lookup
    const validPaths = new Set(
      allFiles.map(f => this.filePathToRoute(f, docsDir))
    );

    if (this.options.verbose) {
      console.log(`   Known valid routes:`);
      validPaths.forEach(p => console.log(`     ${p}`));
      console.log('');
    }

    // Scan every doc file for internal links
    for (const file of allFiles) {
      const content  = fs.readFileSync(file, 'utf-8');
      const links    = this.extractInternalLinks(content);
      const relPath  = path.relative(docsDir, file);

      for (const link of links) {
        results.total++;
        // Normalise the link (strip trailing slash, query, hash)
        const normalised = link.replace(/\/$/, '').split('?')[0].split('#')[0];

        if (validPaths.has(normalised) || validPaths.has(normalised + '/')) {
          results.valid++;
          if (this.options.verbose) {
            console.log(`   ✔ Valid:  ${relPath} → ${link}`);
          }
        } else {
          results.broken.push({ file: relPath, link });
          console.log(`   ✖ Dead:   ${relPath} → ${link}`);
        }
      }
    }

    return results;
  }

  // ── Recursively get all doc files ────────────────────────────────────────
  getAllDocFiles(dir) {
    const files = [];
    if (!fs.existsSync(dir)) return files;

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...this.getAllDocFiles(fullPath));
      } else if (this.options.extensions.some(ext => entry.name.endsWith(ext))) {
        files.push(fullPath);
      }
    }
    return files;
  }

  // ── Convert file path to URL route ──────────────────────────────────────
  filePathToRoute(filePath, docsDir) {
    const rel = path.relative(docsDir, filePath);
    // Remove extension, normalise separators, add leading slash
    const route = '/' + rel
      .replace(/\\/g, '/')
      .replace(/\.(mdx|md)$/, '')
      .replace(/\/index$/, '');
    return route;
  }

  // ── Extract all internal links from MDX content ─────────────────────────
  extractInternalLinks(content) {
    const links = [];
    // Match markdown links: [text](/path)
    const mdLinkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;
    let match;

    while ((match = mdLinkRegex.exec(content)) !== null) {
      const href = match[2];
      // Only internal links (start with /)
      if (href.startsWith('/') && !href.startsWith('//')) {
        links.push(href);
      }
    }
    return links;
  }
}