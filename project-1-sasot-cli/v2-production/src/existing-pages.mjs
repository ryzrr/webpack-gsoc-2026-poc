/**
 * existing-pages.mjs
 *
 * Ground truth list of pages that currently exist on webpack.js.org
 * under /configuration/. These are the pages a human has actually written.
 *
 * Anything in the schema but NOT in this list = Tier 3 (undocumented gap)
 * Anything in this list AND in the schema    = Tier 1 (human-enriched)
 * Auto-generated with no human page          = Tier 2
 *
 * This list was compiled by auditing webpack.js.org/configuration/
 * as part of GSoC 2026 pre-proposal research.
 */

export const EXISTING_PAGES = new Set([
  // output namespace - has dedicated pages
  'output.filename',
  'output.path',
  'output.publicPath',
  'output.clean',
  'output.chunkFilename',
  'output.assetModuleFilename',
  'output.library',
  'output.module',
  'output.environment',
  'output.globalObject',
  'output.hashFunction',
  'output.hashDigest',
  'output.hashDigestLength',
  'output.hashSalt',
  'output.sourceMapFilename',
  'output.devtoolModuleFilenameTemplate',
  'output.devtoolFallbackModuleFilenameTemplate',
  'output.devtoolNamespace',
  'output.hotUpdateChunkFilename',
  'output.hotUpdateMainFilename',
  'output.hotUpdateGlobal',
  'output.iife',
  'output.importFunctionName',
  'output.scriptType',
  'output.uniqueName',
  'output.wasmLoading',
  'output.chunkLoading',
  'output.chunkFormat',

  // resolve namespace - has dedicated pages
  'resolve.alias',
  'resolve.aliasFields',
  'resolve.conditionNames',
  'resolve.descriptionFiles',
  'resolve.enforceExtension',
  'resolve.extensions',
  'resolve.fallback',
  'resolve.mainFields',
  'resolve.mainFiles',
  'resolve.modules',
  'resolve.roots',
  'resolve.symlinks',
  'resolve.cache',
  'resolve.preferRelative',
  'resolve.preferAbsolute',

  // optimization namespace - has dedicated pages
  'optimization.minimize',
  'optimization.minimizer',
  'optimization.splitChunks',
  'optimization.runtimeChunk',
  'optimization.usedExports',
  'optimization.providedExports',
  'optimization.sideEffects',
  'optimization.concatenateModules',
  'optimization.innerGraph',
  'optimization.moduleIds',
  'optimization.chunkIds',
  'optimization.nodeEnv',
  'optimization.emitOnErrors',
  'optimization.mangleExports',
  'optimization.mangleWasmImports',
  'optimization.removeAvailableModules',
  'optimization.removeEmptyChunks',
  'optimization.mergeDuplicateChunks',
  'optimization.flagIncludedChunks',
  'optimization.realContentHash',

  // module namespace
  'module.rules',
  'module.noParse',
  'module.unsafeCache',
  'module.parser',
  'module.generator',

  // experiments namespace - PARTIALLY documented
  'experiments.asyncWebAssembly',
  'experiments.syncWebAssembly',
  'experiments.outputModule',
  'experiments.topLevelAwait',
  'experiments.lazyCompilation',

  // top-level scalars with pages
  'mode.mode',
  'entry.entry',
  'target.target',
  'devtool.devtool',
  'context.context',
  'watch.watch',

  // stats
  'stats.preset',

  // performance
  'performance.hints',
  'performance.maxAssetSize',
  'performance.maxEntrypointSize',
]);

/**
 * Options that exist in the schema but have NO page on webpack.js.org
 * These are confirmed Tier 3 gaps found during pre-proposal audit.
 */
export const CONFIRMED_GAPS = new Set([
  'output.amdContainer',
  'output.auxiliaryComment',
  'output.libraryExport',
  'output.libraryTarget',
  'output.umdNamedDefine',
  'output.workerPublicPath',
  'output.workerChunkLoading',
  'output.workerWasmLoading',
  'output.cssFilename',
  'output.cssChunkFilename',
  'output.trustedTypes',
  'output.ignoreBrowserWarnings',
  'output.strictModuleErrorHandling',
  'output.strictModuleExceptionHandling',
  'experiments.buildHttp',
  'experiments.cacheUnaffected',
  'experiments.deferImport',
  'experiments.futureDefaults',
  'experiments.backCompat',
  'optimization.avoidEntryIife',
  'optimization.portableRecords',
  'optimization.checkWasmTypes',
  'infrastructureLogging.level',
  'infrastructureLogging.debug',
  'infrastructureLogging.colors',
  'infrastructureLogging.appendOnly',
  'infrastructureLogging.console',
  'infrastructureLogging.stream',
  'snapshot.buildDependencies',
  'snapshot.module',
  'snapshot.resolve',
  'snapshot.immutablePaths',
  'snapshot.managedPaths',
  'snapshot.unmanagedPaths',
  'dotenv.dir',
  'dotenv.prefix',
  'dotenv.template',
]);