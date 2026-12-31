'use strict';
const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const seen = new Map();

/** ?v= podľa času zmeny súboru, aby prehliadač po nasadení nedržal staré súbory. */
function asset(file) {
  if (!seen.has(file)) {
    let v = '0';
    try { v = Math.floor(fs.statSync(path.join(PUBLIC_DIR, file)).mtimeMs).toString(36); } catch (_) { /* bez verzie */ }
    seen.set(file, `/${file}?v=${v}`);
  }
  return seen.get(file);
}

module.exports = { asset };
