'use strict';
/**
 * Emoji v textoch stránok sa pri posielaní nahradia čiarovými ikonami z public/icons.svg,
 * aby vyzerali rovnako na každom zariadení. V HTML a v prekladoch teda ostáva obyčajné emoji.
 */

const { asset } = require('./asset');

const ICONS = {
  '✨': 'sparkles',
  '🔑': 'key', '🔓': 'key',
  '📜': 'scroll',
  '⚠': 'alert',
  '⚖': 'scale',
  '🔗': 'link',
  '🔄': 'refresh',
  '📊': 'chart',
  '📈': 'trend',
  '📞': 'phone', '📱': 'phone',
  '🔒': 'lock',
  '✅': 'check',
  '🏠': 'house', '🏡': 'house',
  '🏢': 'building', '🏙': 'building',
  '🌿': 'tree',
  '🏗': 'crane',
  '👍': 'thumb',
  '🔧': 'wrench',
  '🏭': 'factory',
  '🗺': 'map',
  '📍': 'pin',
  '📖': 'book',
  '🎯': 'target',
  '🛡': 'shield',
  '💡': 'bulb',
  '⚡': 'zap',
  '🤝': 'hands',
  '👆': 'pointer',
  '📸': 'camera',
  '📩': 'mail', '✉': 'mail',
  '📦': 'box',
  '🧾': 'receipt',
  '⚙': 'gear',
  '💬': 'chat',
  '👤': 'user',
  '👥': 'users'
};
const EMOJI = new RegExp(`(?:${Object.keys(ICONS).join('|')})\\uFE0F?`, 'gu');
const SKIP = new Set(['script', 'style', 'title', 'textarea', 'option', 'svg']);

const icon = id => `<svg class="icn" aria-hidden="true"><use href="${asset('icons.svg')}#${id}"></use></svg>`;
const withIcons = html => html.replace(EMOJI, e => icon(ICONS[e.replace('\uFE0F', '')]));

/** Nahradí emoji v textoch dokumentu, nie v skriptoch a atribútoch. */
function iconizeDom($) {
  const texts = [];
  (function walk(node) {
    (node.children || []).forEach(ch => {
      if (ch.type === 'text') texts.push(ch);
      else if (ch.type === 'tag' && !SKIP.has(ch.name)) walk(ch);
    });
  })($('body')[0]);
  texts.forEach(node => {
    const html = $.html(node);
    const out = withIcons(html);
    if (out !== html) $(node).replaceWith(out);
  });
}

module.exports = { withIcons, iconizeDom };
