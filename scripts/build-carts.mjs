#!/usr/bin/env node
/**
 * Validates every curated circuit in designs/*.bb.json, renders its lossless
 * .bb.png picture cart (PNG image with embedded design JSON in an iTXt chunk),
 * verifies round-trip decoding, and refreshes computed stats in carts.json.
 *
 * The model, cart codec and renderer come from a breadboard-bench checkout (default ../breadboard-bench,
 * override with BREADBOARD_BENCH), which needs `npm install` for the renderer.
 *
 * Usage:
 *   npm run carts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BENCH_DIR = process.env.BREADBOARD_BENCH || path.resolve(ROOT, '../breadboard-bench');

const { normalizeDesign, analyze, layoutMetrics, LIBRARY } = await import(pathToFileURL(path.join(BENCH_DIR, 'src/model.js')).href);
const { decodePngCart } = await import(pathToFileURL(path.join(BENCH_DIR, 'src/cart.js')).href);
const { renderPng } = await import(pathToFileURL(path.join(BENCH_DIR, 'src/render.js')).href);

const cartsPath = path.join(ROOT, 'carts.json');
const catalog = JSON.parse(fs.readFileSync(cartsPath, 'utf8'));

let failures = 0;
for (const entry of catalog) {
  const jsonPath = path.join(ROOT, entry.cartFile);
  const pngPath = path.join(ROOT, entry.pictureFile);
  const raw = fs.readFileSync(jsonPath, 'utf8');
  const design = normalizeDesign(JSON.parse(raw));
  const a = analyze(design);
  const m = layoutMetrics(design);
  const errors = a.checks.filter((c) => c.level === 'error');
  const warnings = a.checks.filter((c) => c.level === 'warning');
  const firmwareHints = a.checks
    .filter((c) => c.code === 'firmware' || c.code === 'uart-firmware' || c.code === 'button')
    .map((c) => c.message);

  // Render crisp frameless .bb.png picture cart with embedded design JSON
  const { buffer: png } = renderPng(design, {
    board: entry.boardColor || 'cream',
    tidy: entry.tidy ?? true,
    showHeader: false,
    showFooter: false,
    showWireIds: false,
    scale: 2,
    embedDesign: true,
  });
  fs.writeFileSync(pngPath, png);

  // Verify picture cart round-trips cleanly
  const decoded = decodePngCart(new Uint8Array(png));
  if (!decoded || decoded.parts.length !== design.parts.length || decoded.wires.length !== design.wires.length) {
    console.error(`FAIL ${entry.id}: PNG cart round-trip mismatch`);
    failures++;
    continue;
  }

  const partSummary = design.parts.map((p) => ({
    id: p.id,
    type: p.type,
    name: LIBRARY[p.type]?.short || p.type,
    at: p.at,
    to: p.to || null,
  }));

  entry.stats = {
    boards: design.boards.length,
    joined: design.boards.length > 1 ? design.boards.every((b, i) => i === 0 || b.rails.length < 4) : false,
    cols: design.boards[0].cols,
    parts: design.parts.length,
    wires: design.wires.length,
    errors: errors.length,
    warnings: warnings.length,
    crossings: m.wireCrossings,
    wiresOverParts: m.wiresOverParts.length,
    jsonSizeBytes: Buffer.byteLength(raw, 'utf8'),
    pngSizeBytes: png.length,
  };
  entry.partsList = partSummary;
  entry.firmwareHints = firmwareHints;

  const status = errors.length === 0 && warnings.length === 0 ? 'OK' : `WARN(${errors.length}e/${warnings.length}w)`;
  console.log(
    `[${status}] ${entry.id}: ${design.boards.length}b, ${design.parts.length}p, ${design.wires.length}w, ` +
    `${m.wireCrossings} crossings, ${(png.length / 1024).toFixed(1)} KiB .bb.png`
  );
  if (errors.length > 0) failures++;
}

fs.writeFileSync(cartsPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
if (failures > 0) process.exit(1);
console.log(`Built and verified ${catalog.length} Breadboard Bench picture carts.`);
