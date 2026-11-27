# Breadboard Bench Showcase

A gallery of breadboard circuits designed with the [Breadboard Bench](https://github.com/stephenwil/breadboard-bench) MCP server. Each one opens in the browser bench, where you can trace nets, read the checks and edit the circuit, and each one downloads as a `.bb.png` picture cart: a PNG with the design JSON stored inside it, which you can drop back onto the bench.

This repo holds only the circuits and the gallery page:

- `index.html`: the gallery. You can search and filter, open a circuit in the bench, or download its PNG cart or JSON. Dropping a `.bb.png` or `.bb.json` onto the page opens it in the bench.
- `carts.json`: the catalog. You edit the title, description, tags, category and rank by hand. `stats`, `partsList` and `firmwareHints` are generated.
- `designs/`: each circuit is a `<id>.bb.json` design plus its `<id>.bb.png` picture cart.

The bench itself is not copied here. The breadboard-bench repo publishes it to GitHub Pages at `/breadboard-bench/bench/`, built from the same viewer and model the MCP server uses. The gallery links to it with `?catalog=<this carts.json>&cart=<a design>`. Both sites are on `stephenwil.github.io`, so the bench can fetch the carts, and it shows a picker for these circuits and a link back here.

## Adding a circuit

1. Export a design from Breadboard Bench (the viewer's **JSON** button, or `save_design`) to `designs/<id>.bb.json`.
2. Add an entry to `carts.json` with `id`, `title`, `author`, `mcu`, `category`, `tags`, `description`, `featuredRank`, `cartFile` and `pictureFile`.
3. Run `npm run carts`. It runs every design through the model's checks, renders its `.bb.png` with the design stored inside, confirms the PNG decodes back to the same design, and fills in the generated fields. It exits non-zero if any design has check errors.

The scripts take the model and renderer from a breadboard-bench checkout, by default `../breadboard-bench` (set `BREADBOARD_BENCH` to use another). `npm run carts` needs `npm install` done in that checkout, because rendering uses `@resvg/resvg-js`.

## Checks

`npm run check` confirms that every circuit passes the model's checks, that each PNG holds the current design, and that the stats are up to date. CI runs it against breadboard-bench's `main` on every pull request and before every deploy, so a model change that breaks a showcase circuit stops the deploy instead of publishing a circuit the bench reports errors on.

## Running locally

```sh
npm run serve
```

This builds the bench from the breadboard-bench checkout and serves both with the github.io layout on port 8765: the gallery at `/breadboard-showcase/` and the bench at `/breadboard-bench/bench/`.

## Deploying

`.github/workflows/deploy-pages.yml` checks the circuits, then publishes `index.html`, `carts.json` and `designs/` to GitHub Pages on every push to `main`. There is no build step: commit the generated `.bb.png` files and `carts.json`.
