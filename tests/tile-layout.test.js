import test from "node:test";
import assert from "node:assert/strict";
import { tileLayout } from "../src/lib/calc/tile-layout.js";

const room = { lengthFt: 10, widthFt: 8, tileLengthIn: 12, tileWidthIn: 12, groutIn: 0 };
const area = (r) => r.pieces.reduce((s, p) => s + p.w * p.h, 0);

test("exact fit has no cuts, centred or not", () => {
  for (const centered of [false, true]) {
    const r = tileLayout({ ...room, centered });
    assert.equal(r.full, 80);
    assert.equal(r.cut, 0);
  }
});

test("pieces cover the whole floor when joints are zero", () => {
  for (const offset of [false, true]) for (const centered of [false, true]) {
    const r = tileLayout({ ...room, lengthFt: 10.25, widthFt: 8.5, offset, centered });
    assert.ok(Math.abs(area(r) - 123 * 102) < 1e-6);
  }
});

test("centring removes a narrow strip", () => {
  const corner = tileLayout({ ...room, lengthFt: 121 / 12 });
  const centred = tileLayout({ ...room, lengthFt: 121 / 12, centered: true });
  assert.ok(Math.abs(corner.narrowestIn - 1) < 1e-6);
  assert.ok(Math.abs(centred.narrowestIn - 6.5) < 1e-6);
});

test("tile bigger than the room is one cut piece", () => {
  const r = tileLayout({ ...room, lengthFt: 0.5, widthFt: 0.5, centered: true });
  assert.equal(r.pieces.length, 1);
  assert.equal(r.pieces[0].w, 6);
});

test("very large jobs are not drawn", () => {
  assert.equal(tileLayout({ ...room, lengthFt: 200, widthFt: 200 }), null);
});

test("balanced offset layout is never worse than starting in a corner", () => {
  for (const lengthFt of [8.3, 9, 10.1, 11.75, 12.5]) {
    const args = { ...room, lengthFt, tileLengthIn: 24, groutIn: 0.125, offset: true };
    const corner = tileLayout(args);
    const balanced = tileLayout({ ...args, centered: true });
    assert.ok(balanced.narrowestIn >= corner.narrowestIn - 1e-6, `${lengthFt} ft`);
  }
});
