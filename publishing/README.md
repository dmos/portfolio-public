# Publishing pipeline

Static blog and (Phase 2) archive at [alexzeh.com](https://alexzeh.com), built as an Astro add-on alongside the Vite portfolio SPA. This document covers setup, daily use, POSSE syndication, Notion tracking, and how to extend to Phase 2.

## Architecture

Three layers on one domain:

| Layer | URL | Build | Purpose |
|-------|-----|-------|---------|
| **Portfolio** | `/` | Vite SPA | Design-leadership case studies (hiring audience) |
| **Blog** | `/blog/` | Astro (static HTML) | Thought leadership — POSSE canonical |
| **Archive** | `/archive/` | Astro (Phase 2) | 20-year body of work — explorations, motion, prototypes |

Four sources of truth:

```
Obsidian (words)  →  publish scripts  →  repo markdown  →  Astro build  →  alexzeh.com (canonical)
Notion (pipeline) — status, syndication URLs, metrics only (not the manuscript)
Substack / Medium / Subwave — distribution copies with canonical pointing home
```

```text
Obsidian vault                portfolio repo                    Vercel dist/
┌─────────────────┐          ┌──────────────────────┐         ┌─────────────────┐
│ content/        │ publish  │ publishing/src/      │ merge   │ /blog/*.html    │
│  publish: true  │ ───────► │  content/blog/       │ ──────► │ /blog/rss.xml   │
│                 │          │                      │         │ /index.html SPA │
│ case-studies/   │ sync     │ src/content/         │ vite    │                 │
│  (portfolio)    │ ───────► │  (unchanged)         │ ──────► │                 │
└─────────────────┘          └──────────────────────┘         └─────────────────┘
         │                              │
         └──────── Notion Publishing pipeline (tracker) ────────┘
```

## Prerequisites

- Node.js 20+ (same as portfolio)
- Obsidian vault with a `content/` folder for blog posts
- [Notion — Publishing pipeline](https://www.notion.so/a4cba4854cbb4a888e6404ec86f6e318) database (Content OS)
- Optional: `VAULT_PATH` set locally for vault → repo sync

## Quick start

```bash
npm install

# Portfolio dev (unchanged)
npm run dev                    # http://127.0.0.1:3005

# Blog dev (Astro only)
npm run dev:blog               # http://127.0.0.1:4321/blog/

# Full production build (portfolio + blog + merge)
npm run build
npm run preview                # preview dist/ locally
```

Deploy: push to `main`. Vercel runs `prebuild` → `vite build` → `build:publishing` → `merge-dist.mjs`.

## Publishing a blog post

### 1. Write in Obsidian

Create or edit a note under `content/` (or a subfolder). Frontmatter:

```yaml
---
title: "Post title"
slug: post-slug
date: 2026-05-26
subtitle: "One-line description for OG and RSS"
series: "Intent Layer"
format: essay          # essay | talk | update | excerpt
category: Articles
tags: [intent, design-leadership]
publish: true          # required — script skips without this
draft: false
---
```

Optional: `updated`, `origin` (e.g. "Adapted from a talk at …").

Images: use Obsidian wiki-links — they are rewritten on publish:

```markdown
![[diagram.png]]
```

### 2. Track in Notion

In [Publishing pipeline](https://www.notion.so/a4cba4854cbb4a888e6404ec86f6e318), create or update a row:

| Field | Example |
|-------|---------|
| Title | Post title |
| Section | Blog |
| Slug | `post-slug` |
| Obsidian path | `content/posts/post-slug.md` |
| Status | Ready (when manuscript is done) |
| Substack pub | Intent Layer |
| Series role | Spine / Companion / … |

Do not paste the full essay body into Notion — briefs and pipeline state only.

### 3. Sync vault → repo

```bash
export VAULT_PATH="$HOME/path/to/your/vault"
npm run publish:blog
```

This writes to `publishing/src/content/blog/{slug}.md` and copies images to `publishing/public/images/blog/`.

If `VAULT_PATH` is unset, the script skips and the build uses **committed** markdown in `publishing/src/content/blog/` (same trust model as portfolio sync).

### 4. Commit and deploy

```bash
git add publishing/
git commit -m "Publish: post-slug"
git push origin main
```

### 5. Verify canonical HTML (not the browser SPA)

```bash
curl -sL "https://alexzeh.com/blog/post-slug/" | grep -oE 'rel="canonical" href="[^"]+"|property="og:url" content="[^"]+"'
curl -sL "https://alexzeh.com/blog/rss.xml" | head -20
```

Expected canonical: `https://alexzeh.com/blog/post-slug/`

### 6. POSSE syndication (manual)

Order matters: **home first, then syndicate.**

1. Wait 1–2 days; submit URL in [Google Search Console](https://search.google.com/search-console)
2. **Medium:** Import story → paste `https://alexzeh.com/blog/post-slug/` (auto canonical)
3. **Substack (Intent Layer pub):** paste post, set canonical URL field, add "originally published at" line
4. **Subwave:** paste post, link to canonical at top or bottom
5. **Notion:** Status → Published, fill Canonical URL, Medium URL, Substack URL, Subwave URL, Syndicated to, metrics

## npm scripts

| Script | What it does |
|--------|----------------|
| `npm run dev:blog` | Astro dev server for `/blog/` only |
| `npm run publish:blog` | Vault → `publishing/src/content/blog/` + images |
| `npm run validate:blog` | Validate synced blog markdown + images (prebuild) |
| `npm run publish` | One-shot: `sync:content` + `publish:blog` |
| `npm run build:publishing` | `astro build --root publishing` |
| `npm run build` | prebuild (sync + validate) → Vite + Astro + merge into `dist/` |
| `npm run sync:content` | Portfolio vault sync (same `VAULT_PATH`) |

## Repo layout (publishing)

```text
publishing/
├── README.md                 ← this file
├── astro.config.mjs          site: https://alexzeh.com
├── src/
│   ├── content.config.ts     blog collection schema (Zod)
│   ├── content/blog/*.md     committed posts (from publish:blog)
│   ├── layouts/BaseLayout.astro   canonical, OG, RSS link
│   ├── pages/blog/
│   │   ├── index.astro       /blog/
│   │   ├── [...slug].astro   /blog/:slug/
│   │   └── rss.xml.ts        /blog/rss.xml
│   ├── plugins/remark-wiki-images.js
│   └── styles/blog.css       shared tokens + prose
└── public/images/blog/       post images

scripts/
├── publish-blog.mjs          vault → blog (Phase 1)
├── publish-archive.mjs       (Phase 2 — not yet)
└── merge-dist.mjs            publishing/dist → dist/

shared/styles/                tokens + typography (portfolio + blog)
```

## Blog content schema

Defined in `publishing/src/content.config.ts`:

| Field | Required | Notes |
|-------|----------|-------|
| `title` | yes | |
| `slug` | yes | URL segment |
| `pubDate` | yes | ISO date |
| `description` | no | OG + RSS |
| `updatedDate` | no | |
| `series` | no | e.g. Intent Layer |
| `format` | no | essay, talk, update, excerpt |
| `category` | no | |
| `tags` | no | string array |
| `origin` | no | attribution block above body |
| `draft` | no | `true` excludes from build |

Canonical URL is generated at build time: `https://alexzeh.com/blog/{slug}/`

## Notion — Publishing pipeline

Database: [Publishing pipeline](https://www.notion.so/a4cba4854cbb4a888e6404ec86f6e318) (Content OS)

Key properties for POSSE:

- **Section** — Blog | Archive
- **Slug**, **Obsidian path** — link row to vault file
- **Canonical URL** — fill after deploy
- **Substack URL**, **Medium URL**, **Subwave URL**
- **Syndicated to** — multi-select
- **Substack pub** — Intent Layer | Archive
- **Status** — Idea → … → Ready → Published (…)

Views: Pipeline (board by Status), Calendar, Performance.

Notion is **not** wired to the build in Phase 1 — update it manually after publish/syndicate. Phase 1.5 option: read Notion "Ready" rows as publish trigger via API.

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `VAULT_PATH` | _(unset)_ | Obsidian portfolio vault root (case studies + blog) |
| `BLOG_VAULT_DIR` | `content` | Subfolder scanned by `publish:blog` (`{VAULT_PATH}/content/`) |

Portfolio sync and blog sync share the same `VAULT_PATH`. Example:

```bash
export VAULT_PATH="/Users/alex/Documents/work remote vault/portfolio"
npm run publish   # sync portfolio + blog in one step
```

Portfolio sync still uses its own whitelist ([`scripts/sync-content.mjs`](../scripts/sync-content.mjs)).

## Extending to Phase 2 — Archive

Phase 2 adds `/archive/` for historical body-of-work (B&O motion prototypes, explorations). Portfolio case studies stay in the SPA — archive is not a duplicate of Mendix/Manychat work.

### Checklist

1. **Content collection** — add `archive` to `publishing/src/content.config.ts`:
   - `year`, `era`, `type` (project | exploration | prototype | writing | motion)
   - `relatedPost` (blog slug), `relatedPortfolio` (case study id)

2. **Pages** — `publishing/src/pages/archive/index.astro` (timeline by year) and `[...slug].astro`

3. **RSS** — `publishing/src/pages/archive/rss.xml.ts` (separate feed for Archive Substack)

4. **Layout** — `ArchiveLayout.astro` with `<video>` embeds for motion prototypes

5. **Publish script** — `scripts/publish-archive.mjs`:
   - Scan vault `archive/` for `archive: true`
   - Output to `publishing/src/content/archive/`
   - Copy/transcode `.mov` → `.webm` + `.mp4` into `publishing/public/media/archive/`
   - Requires `ffmpeg` locally for video transcode

6. **Vault frontmatter** (new folder `archive/`):

   ```yaml
   ---
   title: "BeoSound 5 — interaction design at the edge of physical and digital"
   slug: beosound-5
   year: 2006
   era: "B&O IdeaLab"
   type: project
   description: "Navigation prototypes for a physical wheel controlling a digital library"
   tags: [physical-digital, interaction-design, B&O, motion]
   archive: true
   ---
   ```

7. **Build** — add `"publish:archive": "node scripts/publish-archive.mjs"` and include in `"publish"` script; `merge-dist.mjs` already merges all of `publishing/dist/` into `dist/`

8. **Header** — add Archive link in `publishing/src/layouts/BaseLayout.astro` and optionally portfolio `Header.tsx`

9. **POSSE** — same loop as blog; use **Substack (Archive)** publication and Notion Section = Archive

10. **Seed content** — migrate `beosound-5-case-study.md` from vault into `archive/`; attach B&O `.mov` prototypes from vault attachments

### Phase 2 verification

```bash
curl -sL "https://alexzeh.com/archive/beosound-5/" | grep -E 'rel="canonical"|<video'
curl -sL "https://alexzeh.com/archive/rss.xml" | head -20
```

### Motion / video notes

- Syndicated copies (Medium/Substack) will not keep inline video — canonical page holds motion demos
- Add a line in syndicated posts: "Motion prototypes at [canonical URL]"
- Prefer `.webm` + `.mp4` fallback in `<VideoEmbed>` component

## Troubleshooting

**`/blog/` shows portfolio SPA instead of static HTML**

- Vercel serves static files before SPA rewrites; if you see the SPA, the Astro build did not merge into `dist/blog/`. Run full `npm run build` locally and check `dist/blog/index.html` exists.

**Post missing after publish**

- Confirm `publish: true` in Obsidian frontmatter
- Confirm `draft: false` (or absent) in generated markdown
- Run `npm run build:publishing` and check for Astro content errors

**Images broken**

- Image must be referenced via `![[file.png]]` in vault; run `publish:blog` with `VAULT_PATH` set
- File must resolve under vault root, `content/`, `attachments/`, or `images/`

**Typecheck fails on publishing/**

- Root `tsconfig.json` excludes `publishing/`; run Astro's own check with `npx astro check --root publishing` if added later

## Related docs

- Portfolio sync: [`scripts/sync-content.mjs`](../scripts/sync-content.mjs) and root [`README.md`](../README.md)
- Vault reference: `personal-os/Knowledge/Reference/publishing-posse-architecture.md` (Obsidian)
- Live blog: [alexzeh.com/blog/](https://alexzeh.com/blog/)
- Live RSS: [alexzeh.com/blog/rss.xml](https://alexzeh.com/blog/rss.xml)
