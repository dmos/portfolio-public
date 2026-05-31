# Alex Zeh — portfolio (source)

Live site: **[alexzeh.com](https://alexzeh.com)** — portfolio SPA at `/`, blog at `/blog/`.

This repository is a **curated source snapshot** of that site: React portfolio, Astro blog, content, and sync scripts. It is **not** the deployment pipeline; production builds from a private working repo. What you see here is the shipped result, not every experiment along the way.

The site is the work, not a presentation of it.

## What this is

A portfolio and blog coded with Claude Code and Cursor. Content is authored in an Obsidian vault and synced into the repo via whitelist scripts — authoring (vault) stays separate from publishing (repo).

If you want to understand how I work in 2026, start with [`scripts/sync-content.mjs`](scripts/sync-content.mjs) and [`publishing/README.md`](publishing/README.md): small pieces of governance with an explicit trust boundary.

The companion repo [Product OS](https://github.com/dmos/design-ops-engine) is the substantive systems answer. This one is proof-of-practice.

## Stack

- React 19 + TypeScript + Vite 6 — portfolio SPA (`/`)
- Astro 5 — static blog (`/blog/`, RSS, canonical/OG for POSSE)
- Marked + js-yaml — markdown rendering
- @vercel/analytics — traffic
- Design tokens in `shared/styles/`

## Build locally

```bash
npm install
npm run dev              # portfolio → http://127.0.0.1:3005
npm run dev:blog         # blog preview
npm run build            # full production build → dist/
```

Content is committed under `src/content/`, `public/images/`, and `publishing/src/content/` so the repo builds without a local Obsidian vault. To sync from your own vault:

```bash
export VAULT_PATH="$HOME/path/to/your/obsidian-portfolio-folder"
npm run publish          # portfolio + blog
npm run sync:content     # portfolio only
npm run publish:blog     # blog only
```

See [`publishing/README.md`](publishing/README.md) for the full blog pipeline.

## Repo layout

```
src/                        Portfolio SPA
publishing/                 Astro blog
shared/styles/              Shared design tokens
scripts/                    Sync, validate, merge-dist
public/images/              Case-study and profile assets
```

## About this snapshot

- **One clean history** — no obligation to show every WIP commit.
- **Same code that ships** — snapshot matches what runs at alexzeh.com.
- **Issues / PRs welcome** for typos or accessibility; day-to-day development happens elsewhere.

## License

All rights reserved unless a `LICENSE` file is added. Code is shared for reference; please ask before reuse.
