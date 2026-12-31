/**
 * game-style.js: the one look every game on the site must have.
 *
 * A game page is data only: a plain round screenshot plus texts. The bezel, the backdrop and the
 * layout come from _includes/watch-shot.html and _sass/_cards.scss. These rules stop a page that
 * would look different from its neighbours. Used by site-preflight.js, so the deploy fails too.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const SHOT = { min: 908, max: 1024 };
const LIMITS = { badge: 28, seoTitle: 60, seoDescriptionMax: 160 };
const CARD_TEXT = { default: [90, 175], ko: [40, 110] };
const SEO_TEXT_MIN = { default: 115, ko: 50 };

/** Width and height of a WebP file, or null when it is not one. */
function webpSize(file) {
  const b = fs.readFileSync(file);
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return null;
}

/** Items of a front matter list as { key: value } objects (flat scalars only). */
function listItems(block, key) {
  const lines = block.split(/\r?\n/);
  const start = lines.findIndex(line => line.startsWith(`${key}:`));
  const items = [];
  for (let i = start + 1; start >= 0 && i < lines.length && /^\s/.test(lines[i]); i++) {
    if (/^\s*-\s/.test(lines[i])) items.push({});
    const pair = lines[i].match(/^\s*(?:-\s+)?([a-z_]+):\s*(.*)$/);
    if (pair && items.length) items[items.length - 1][pair[1]] = pair[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return items;
}

/** games: [{ file, fm }] with fm.__block. Returns a list of error texts. */
function checkGameStyle(games, root) {
  const errors = [];
  const abs = asset => path.join(root, asset.replace(/^\//, ''));
  const size = asset => (asset && fs.existsSync(abs(asset)) ? webpSize(abs(asset)) : null);
  const isShot = dims => dims && dims[0] === dims[1] && dims[0] >= SHOT.min && dims[0] <= SHOT.max;
  const byGame = new Map();

  for (const { file, fm } of games) {
    const fail = text => errors.push(`${file} [game style] ${text}`);
    const shots = listItems(fm.__block, 'screenshots');
    const archived = String(fm.archived) === 'true';
    const range = CARD_TEXT[fm.lang] || CARD_TEXT.default;
    const signature = JSON.stringify([fm.thumbnail, fm.image, fm.order, archived, shots.map(s => s.full)]);

    if (!byGame.has(fm.page_id)) byGame.set(fm.page_id, []);
    byGame.get(fm.page_id).push({ file, fm, signature });

    if (!isShot(size(fm.thumbnail))) fail(`thumbnail must be a square WebP screenshot of ${SHOT.min}-${SHOT.max} px: ${fm.thumbnail}`);
    // A collage or a picture with a drawn watch never belongs to the gallery, so this keeps it off the card.
    if (!shots.some(shot => shot.full === fm.thumbnail)) fail('thumbnail must be one of the plain screenshots of the gallery, not a separate picture.');
    const og = size(fm.image);
    if (!og || og[0] !== 1200 || og[1] !== 630) fail(`image (link preview) must be a 1200x630 WebP: ${fm.image}`);
    if (fm.badge_style) fail('badge_style is not allowed: every badge looks the same.');
    if ([...(fm.badge || '')].length > LIMITS.badge) fail(`badge is longer than ${LIMITS.badge} characters.`);
    if (archived) continue; // An archived game keeps its old page, but its card follows the rules above.

    for (const key of ['seo_title', 'seo_description', 'status_label', 'badge', 'media_note']) if (!fm[key]) fail(`missing ${key}.`);
    if (String(fm.gallery_first) !== 'true' || fm.gallery_style !== 'watch') fail('needs gallery_first: true and gallery_style: watch.');
    if ([...(fm.seo_title || '')].length > LIMITS.seoTitle) fail(`seo_title is longer than ${LIMITS.seoTitle} characters.`);
    const text = [...(fm.description || '')].length;
    if (text < range[0] || text > range[1]) fail(`description is ${text} characters, the card needs ${range[0]}-${range[1]}.`);
    const seo = [...(fm.seo_description || '')].length;
    const seoMin = SEO_TEXT_MIN[fm.lang] || SEO_TEXT_MIN.default;
    if (seo < seoMin || seo > LIMITS.seoDescriptionMax) fail(`seo_description is ${seo} characters, needs ${seoMin}-${LIMITS.seoDescriptionMax}.`);
    if (shots.length < 4 || shots.length > 8) fail(`gallery has ${shots.length} screenshots, needs 4-8.`);
    shots.forEach((shot, i) => {
      if (!shot.title || !shot.caption || !shot.alt) fail(`screenshot ${i + 1} needs title, caption and alt.`);
      if (!isShot(size(shot.full))) fail(`screenshot ${i + 1} must be a square WebP of ${SHOT.min}-${SHOT.max} px: ${shot.full}`);
    });
    if (listItems(fm.__block, 'faq').length < 4) fail('needs at least 4 faq entries.');
  }

  const orders = new Map();
  for (const [pageId, entries] of byGame) {
    if (new Set(entries.map(e => e.signature)).size > 1) errors.push(`[game style] ${pageId}: pictures, their order, order or archived differ between languages.`);
    const order = entries[0].fm.order;
    if (orders.has(order)) errors.push(`[game style] ${pageId} and ${orders.get(order)} share order ${order}.`);
    orders.set(order, pageId);
  }
  return errors;
}

module.exports = { checkGameStyle, webpSize, listItems };
