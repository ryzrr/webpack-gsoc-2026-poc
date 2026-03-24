/**
 * common-errors.mjs
 * Pattern-based common error injection for known webpack config mistakes.
 * In production this would be sourced from GitHub issue frequency analysis.
 */

const EXACT_ERRORS = {
  'output.filename': [
    'Using [contenthash] in development mode causes significantly slower builds',
    'Omitting [name] with multiple entry points causes chunks to overwrite each other',
  ],
  'output.chunkFilename': [
    'Using [contenthash] in development mode causes significantly slower builds',
  ],
  'output.publicPath': [
    'Incorrect publicPath causes 404s for dynamically imported chunks',
    'Missing trailing slash when publicPath is a subdirectory path',
    'Using a relative path instead of absolute breaks nested routes',
  ],
  'output.path': [
    'Must be an absolute path - use path.resolve(__dirname, "dist") not "./dist"',
  ],
  'output.clean': [
    'Setting clean: true in a multi-compiler setup may delete other compiler outputs',
  ],
  'resolve.extensions': [
    'Replacing instead of extending the default array - spread defaults: [...defaults, ".ts"]',
    'Adding extensions without the leading dot - use ".ts" not "ts"',
  ],
  'resolve.alias': [
    'Using relative paths in alias values - always use path.resolve() for absolute paths',
  ],
  'optimization.splitChunks': [
    'Setting chunks: "all" without understanding cache group behaviour causes oversplitting',
    'Setting minSize: 0 produces too many small chunks in production',
  ],
  'optimization.minimize': [
    'Setting minimize: true in development increases build time - production only',
  ],
  'optimization.runtimeChunk': [
    'Setting runtimeChunk: true requires updating HTML script tags - use with HtmlWebpackPlugin',
  ],
};

const TYPE_PATTERNS = [
  {
    match: (ns, key, type) =>
      type.includes('boolean') && ns === 'optimization',
    error: (ns, key) =>
      `Setting ${key}: true in development increases build time - use in production only`,
  },
  {
    match: (ns, key) =>
      key.toLowerCase().includes('path') && key !== 'publicPath',
    error: (ns, key) =>
      `${ns}.${key} must be an absolute path - use path.resolve() not a relative string`,
  },
  {
    match: (ns, key) =>
      (key.includes('Filename') || key.includes('filename')) &&
      !EXACT_ERRORS[`${ns}.${key}`],
    error: () =>
      'Template string [hash] is deprecated - use [contenthash] or [chunkhash]',
  },
];

export function getCommonErrors(namespace, key, type) {
  const errors  = [];
  const fullKey = `${namespace}.${key}`;

  if (EXACT_ERRORS[fullKey]) {
    errors.push(...EXACT_ERRORS[fullKey]);
  }

  for (const pattern of TYPE_PATTERNS) {
    if (pattern.match(namespace, key, type)) {
      const err = pattern.error(namespace, key);
      if (!errors.includes(err)) errors.push(err);
    }
  }

  return errors;
}

export function buildAISummary(namespace, key, description, type, defaultVal) {
  if (!description) {
    return `webpack configuration option ${namespace}.${key}. Type: ${type}. Default: ${JSON.stringify(defaultVal) ?? 'none'}.`;
  }

  const short = description.length > 150
    ? description.substring(0, 147) + '...'
    : description;

  const defaultStr = defaultVal !== undefined
    ? ` Default: ${JSON.stringify(defaultVal)}.`
    : '';

  return `${short}${defaultStr}`
    .replace(/"/g, "'")
    .replace(/\n/g, ' ');
}