/**
 * logger.mjs
 * CLI-friendly logger
 * Style: webpack-style prefixed output
 */

const LEVELS = {
  success: 'cross',
  error:   'cross',
  warn:    'cross',
  info:    'cross',
  fatal:   'cross',
};

// Symbols -  CLI friendly
const SYM = {
  ok:      '[DONE]',
  fail:    '[FAIL]',
  warn:    '[WARN]',
  info:    '[INFO]',
  fatal:   '[FATAL]',
  audit:   '[Audit]',
  plugin:  '[SaSOT]',
  pipe:    '|',
  dash:    '-',
  sep:     '---',
};

export function log(msg) {
  console.log(`  ${SYM.plugin} ${msg}`);
}

export function ok(msg) {
  console.log(`  ${SYM.plugin} [ok]   ${msg}`);
}

export function fail(msg) {
  console.log(`  ${SYM.plugin} [fail] ${msg}`);
}

export function warn(msg) {
  console.log(`  ${SYM.plugin} [warn] ${msg}`);
}

export function info(msg) {
  console.log(`  ${SYM.plugin} [info] ${msg}`);
}

export function fatal(msg) {
  console.log(`  ${SYM.plugin} FATAL: ${msg}`);
}

export function audit(msg) {
  console.log(`  ${SYM.audit} ${msg}`);
}

export function section(title) {
  console.log('');
  console.log(`  --- ${title} ---`);
}

export function divider() {
  console.log('  ' + '-'.repeat(50));
}

export function table(rows) {
  rows.forEach((row) => {
    if (!row || row.length === 0 || row[0] === '') {
      console.log('  |');
      return;
    }
    const [label, value] = row;
    const padded = label.padEnd(28, ' ');
    console.log(`  | ${padded} ${value}`);
  });
}