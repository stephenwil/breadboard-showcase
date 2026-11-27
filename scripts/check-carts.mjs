#!/usr/bin/env node
/**
 * Checks every circuit in carts.json against a breadboard-bench checkout (default ../breadboard-bench,
 * override with BREADBOARD_BENCH): the design has no check errors, its .bb.png holds the same design,
 * and the generated stats are current. Needs no npm install, so CI can run it against breadboard-bench's
 * main branch before each deploy. Fix failures with `npm run carts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BENCH_DIR = path.resolve(process.env.BREADBOARD_BENCH || path.join(ROOT, '../breadboard-bench'));
const M = await import(pathToFileURL(path.join(BENCH_DIR, 'src/model.js')).href);
const { decodePngCart } = await import(pathToFileURL(path.join(BENCH_DIR, 'src/cart.js')).href);

const carts = JSON.parse(fs.readFileSync(path.join(ROOT, 'carts.json'), 'utf8'));
const problems = [];
for (const c of carts) {
  try {
    const design = M.normalizeDesign(JSON.parse(fs.readFileSync(path.join(ROOT, c.cartFile), 'utf8')));
    for (const x of M.analyze(design).checks.filter((x) => x.level === 'error')) problems.push(`${c.id}: ${x.message}`);
    const fromPng = decodePngCart(new Uint8Array(fs.readFileSync(path.join(ROOT, c.pictureFile))));
    if (!fromPng || !isDeepStrictEqual(M.normalizeDesign(fromPng), design)) problems.push(`${c.id}: ${c.pictureFile} does not hold the current design. Run npm run carts.`);
    if (c.stats?.parts !== design.parts.length || c.stats?.wires !== design.wires.length) problems.push(`${c.id}: stats in carts.json are out of date. Run npm run carts.`);
  } catch (err) {
    problems.push(`${c.id}: ${err.message}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.error(`All ${carts.length} circuits pass their checks against ${BENCH_DIR}.`);
