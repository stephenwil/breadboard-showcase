#!/usr/bin/env node
/**
 * Local preview with the github.io layout: this gallery at /breadboard-showcase/ and the bench, built from a
 * breadboard-bench checkout (default ../breadboard-bench, override with BREADBOARD_BENCH), at /breadboard-bench/.
 * Both share one origin, as they do on GitHub Pages, so the bench can fetch the carts. PORT overrides 8765.
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BENCH_DIR = path.resolve(process.env.BREADBOARD_BENCH || path.join(ROOT, '../breadboard-bench'));
const { buildSite, serve } = await import(pathToFileURL(path.join(BENCH_DIR, 'scripts/build-site.mjs')).href);

const site = buildSite();
serve({ '/breadboard-bench/': site, '/breadboard-showcase/': ROOT }, Number(process.env.PORT) || 8765);
console.error('Gallery: /breadboard-showcase/');
