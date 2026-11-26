# Breadboard Bench Showcase

A static gallery of breadboard circuits designed with the [Breadboard Bench](https://github.com/stephenwil/breadboard-bench) MCP server, plus a bench that runs in the browser with no backend.

- `index.html`: the gallery. You can search and filter, open a circuit in the bench, or download its PNG cart or JSON. Dropping a `.bb.png` or `.bb.json` onto the page opens it in the bench.
- `bench.html`: the bench, a port of the server's `public/index.html` with no server behind it. It loads carts from `?cart=designs/<id>.bb.json`, from `#cart=<base64url>` share links, from `?blank=1`, or by drag and drop. It exports PNG carts, JSON and share links.
- `designs/`: each circuit is a `.bb.json` design plus a `.bb.png` picture cart. The PNG holds the same design JSON in an `iTXt` chunk with the keyword `breadboard-bench`.
- `carts.json`: the catalog the gallery reads. You edit the title, description, tags, category and rank by hand. `stats`, `partsList` and `firmwareHints` are generated.
- `lib/model.js`, `lib/cart.js`: copies of `src/model.js` and `src/cart.js` from breadboard-bench.

## Adding a circuit

1. Export a design from Breadboard Bench (the viewer's **JSON** button, or `save_design`) to `designs/<id>.bb.json`.
2. Add an entry to `carts.json` with `id`, `title`, `author`, `mcu`, `category`, `tags`, `description`, `featuredRank`, `cartFile` and `pictureFile`.
3. Rebuild the picture carts and stats:

   ```sh
   BREADBOARD_BENCH=../breadboard-bench node scripts/build-carts.mjs
   ```

   The script runs every design through `analyze()`, renders a `.bb.png` with the embedded design, checks that the PNG decodes back to the same design, and fills in the generated stats. It exits non-zero if any design has check errors. Rendering needs a breadboard-bench checkout with `npm install` done, because it uses `@resvg/resvg-js`.

## Keeping the model in sync

`lib/` holds copies, so update them after changing the model in breadboard-bench:

```sh
cp ../breadboard-bench/src/model.js ../breadboard-bench/src/cart.js lib/
```

## Running locally

```sh
python3 -m http.server 8765
```

Then open http://localhost:8765/. The page needs to be served over HTTP, because ES modules and `fetch` don't load from `file://`.

## Deploying

`.github/workflows/deploy-pages.yml` publishes the repo root to GitHub Pages on every push to `main`. The repo has no build step: commit the generated `.bb.png` files and `carts.json`.
