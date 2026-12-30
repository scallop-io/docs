# **Scallop Docs**

<div align="center"><figure><picture><source srcset="./.gitbook/assets/logotype_primary_color.svg" media="(prefers-color-scheme: dark)"><img src="./.gitbook/assets/logotype_reversed_primary_color.svg" alt="Scallop Logo"></picture><figcaption></figcaption></figure></div>

- [English Docs](./en/README.md)
- [閱讀繁體中文文件](./zh/README.md)

## Run the site

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # writes dist/
pnpm preview  # shows dist/ at http://localhost:4377
pnpm check    # code style, types, tests, then every link in dist/
pnpm lint     # fixes code style with Biome
```

Edit the pages in `en/` and `zh/`. The sidebar order is in each `SUMMARY.md`. Restart `pnpm dev` to see changes.

## How it works

`scripts/content/` turns the GitBook Markdown in `en/` and `zh/` into [Starlight](https://starlight.astro.build) pages in `src/content/docs/`. Those files are generated, so do not edit them. Astro then builds `dist/`, and Vercel serves it.

- `scripts/content/config.mjs`: labels, and which English page matches which Chinese page
- `scripts/content/blocks.mjs`: the HTML for each GitBook block
- `api/mcp.js`: the MCP server at `/mcp`, so AI apps can search the docs
- `vercel.json`: redirects from old URLs

When you add or remove a page, update `scripts/live-paths.txt` too, or `pnpm check` fails.
