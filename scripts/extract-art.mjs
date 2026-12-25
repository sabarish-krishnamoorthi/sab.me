#!/usr/bin/env node
// Cuts the four illustrations out of the approved mobile reference (design/sab-mobile.png).
// Run once with `npm run art` when the reference changes; the outputs are committed.
// The reference itself is never shipped: it lives outside public/ and src/.
//
// Rectangles are left, top, width, height in the 941 x 1672 reference (see CLAUDE.md).
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = 'design/sab-mobile.png';
const OUT = 'src/assets/art';
const PAPER = '#FDF5E6';

/** White shape on transparent, blurred a little, used as the alpha channel of a crop. */
function mask(width, height, shape, blur) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>
    <g filter="url(#f)" fill="#fff">${shape}</g></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/**
 * Crop, then make two things transparent: everything outside `shape`, and pixels that are
 * plain paper. The page is the same ivory, so keying the paper out changes nothing visible
 * except that the reference's faint paper grain can never show as a seam.
 */
async function cut({ name, left, top, width, height, shape, blur, fade }) {
  const { data } = await sharp(SRC)
    .extract({ left, top, width, height })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const alpha = await sharp(await mask(width, height, shape, blur))
    .extractChannel('alpha')
    .raw()
    .toBuffer();
  const [pr, pg, pb] = [0xfd, 0xf5, 0xe6];
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const dist = Math.max(Math.abs(r - pr), Math.abs(g - pg), Math.abs(b - pb));
    const key = Math.min(1, Math.max(0, (dist - 5) / 12));
    rgba[i * 4] = r;
    rgba[i * 4 + 1] = g;
    rgba[i * 4 + 2] = b;
    const f = fade ? fade(i % width, Math.floor(i / width)) : 1;
    rgba[i * 4 + 3] = Math.round(alpha[i] * key * f);
  }
  const out = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}.webp ${out.width}x${out.height} ${out.size} bytes`);
}

await mkdir(OUT, { recursive: true });

// Street: keep the tall palm on the right and everything below the intro text.
// The polygon runs past the outer edges so only the two inner edges are feathered;
// the sides bleed to the page edge and the painted bottom edge is left as drawn.
await cut({
  name: 'street',
  left: 0,
  top: 380,
  width: 941,
  height: 520,
  shape: '<polygon points="762,-40 981,-40 981,560 -40,560 -40,130 762,130"/>',
  blur: 2,
  // The palm's sky wash is cut by the crop; fade its top and left so no edge shows on the paper.
  fade: (x, y) =>
    y >= 130 ? 1 : Math.min(1, Math.max(0, y / 26)) * Math.min(1, Math.max(0, (x - 762) / 26)),
});

// Small pieces: a soft inset edge so the reference's paper grain never shows as a seam.
const inset = (w, h, by = 5) =>
  `<rect x="${by}" y="${by}" width="${w - 2 * by}" height="${h - 2 * by}" rx="${by}"/>`;
await cut({
  name: 'key',
  left: 38,
  top: 904,
  width: 78,
  height: 56,
  shape: inset(78, 56, 3),
  blur: 1.5,
});
await cut({
  name: 'bus',
  left: 35,
  top: 1399,
  width: 216,
  height: 119,
  shape: inset(216, 119),
  blur: 2.5,
});
await cut({
  name: 'shop',
  left: 35,
  top: 1535,
  width: 216,
  height: 119,
  shape: inset(216, 119),
  blur: 2.5,
});

// Social preview: the street alone on plain paper. No wordmark art, no sun, no emblem.
await mkdir('public', { recursive: true });
const og = await sharp(`${OUT}/street.webp`)
  .flatten({ background: PAPER })
  .extract({ left: 0, top: 26, width: 941, height: 494 })
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/og.jpg');
console.log(`og.jpg ${og.width}x${og.height} ${og.size} bytes`);
