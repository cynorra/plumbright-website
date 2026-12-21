/**
 * Where each tile lands on a rectangular floor, for straight and half-offset
 * (brick) layouts. All lengths in inches. Joints are between tiles only.
 */
import { requirePositive, requireNonNegative } from "./util.js";

const EPS = 1e-6;
export const MAX_PIECES = 3000;

/** Pieces along one run when the first tile starts `start` inches in (0 or less). */
function run(total, tile, grout, start = 0) {
  const out = [];
  for (let x = start; x < total - EPS; x += tile + grout) {
    const from = Math.max(0, x);
    const size = Math.min(total, x + tile) - from;
    if (size > EPS) out.push({ from, size, cut: size < tile - EPS });
  }
  return out;
}

/** Start position that gives equal edge pieces, never narrower than half a tile when that is possible. */
export function centeredStart(total, tile, grout) {
  if (total <= tile + EPS) return 0;
  const pitch = tile + grout;
  const corner = run(total, tile, grout);
  if (corner.every((p) => !p.cut)) return 0;
  let full = Math.max(0, Math.floor((total - grout) / pitch + EPS));
  let edge = (total - full * tile - (full + 1) * grout) / 2;
  if (edge < tile / 2 && full > 0) {
    full -= 1;
    edge += pitch / 2;
  }
  // a single piece covers the whole run
  if (edge <= EPS) return 0;
  return edge - tile;
}

/** Start of a row, moved half a tile for every second row of an offset layout. */
function rowStart(x0, pitch, shifted) {
  const start = x0 + (shifted ? pitch / 2 : 0);
  return start > EPS ? start - pitch : start;
}

/**
 * Offset layouts have two kinds of row, so centring one of them can leave a
 * sliver in the other. Try starts 1/16 in apart and keep the one whose
 * narrowest piece, over both rows, is widest.
 */
export function offsetStart(total, tile, grout) {
  const pitch = tile + grout;
  let best = { x0: 0, narrowest: -1 };
  for (let x0 = 0; x0 > -pitch; x0 -= 1 / 16) {
    const pieces = [false, true].flatMap((s) => run(total, tile, grout, rowStart(x0, pitch, s)));
    const narrowest = Math.min(...pieces.map((p) => p.size));
    if (narrowest > best.narrowest + EPS) best = { x0, narrowest };
  }
  return best.x0;
}

export function tileLayout({ lengthFt, widthFt, tileLengthIn, tileWidthIn, groutIn = 0.125, offset = false, centered = false }) {
  requirePositive(lengthFt, "length");
  requirePositive(widthFt, "width");
  requirePositive(tileLengthIn, "tile length");
  requirePositive(tileWidthIn, "tile width");
  requireNonNegative(groutIn, "grout joint");
  const L = lengthFt * 12;
  const W = widthFt * 12;
  if ((L / (tileLengthIn + groutIn)) * (W / (tileWidthIn + groutIn)) > MAX_PIECES) return null;

  const x0 = centered ? (offset ? offsetStart : centeredStart)(L, tileLengthIn, groutIn) : 0;
  const y0 = centered ? centeredStart(W, tileWidthIn, groutIn) : 0;
  const pitch = tileLengthIn + groutIn;
  const pieces = [];
  run(W, tileWidthIn, groutIn, y0).forEach((row, i) => {
    for (const col of run(L, tileLengthIn, groutIn, rowStart(x0, pitch, offset && i % 2 === 1))) {
      pieces.push({ x: col.from, y: row.from, w: col.size, h: row.size, cut: col.cut || row.cut });
    }
  });

  return {
    lengthIn: L,
    widthIn: W,
    pieces,
    full: pieces.filter((p) => !p.cut).length,
    cut: pieces.filter((p) => p.cut).length,
    narrowestIn: Math.min(...pieces.map((p) => Math.min(p.w, p.h))),
  };
}
