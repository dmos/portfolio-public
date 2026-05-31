---
title: Hello, world
slug: hello-world
description: Hello World - the tech stack behind my portfolio and my blog
pubDate: 2026-05-26T00:00:00.000Z
format: update
tags:
  - obsidian
  - cursor
  - design-engineering
  - vercel
draft: false
---

This is the first longish-form post on my self-build blog, where I write about design leadership and publish work that doesn’t fit my [portfolio](https://alexzeh.com/).

## The repo
I've vibe-coded this blog and my portfolio with Cursor and my Obsidian database.


If you want to run your own portfolio on the same stack, the [repo is here](https://github.com/dmos/portfolio).

Design decisions, information architecture, content structure, and copy he code is Cursor-assisted. A making-of post is in progress.


## How it's built
Three layers: Obsidian for writing, Cursor for code, Vercel for hosting. Everything else is glue.

I write in Obsidian. One vault holds portfolio case studies, experience entries, about copy, and blog posts. All markdown. Images use Obsidian wiki-links; sync scripts rewrite them to web paths on publish. Drafts live in `_private/` or behind a `draft` filename prefix. They never ship.

The portfolio is a Vite + React single-page app: fast, interactive, tuned for recruiters. The blog is Astro: static HTML, RSS, proper canonical URLs and Open Graph tags. That matters if you syndicate elsewhere and want search engines to know where the original lives. Both paths copy committed markdown into the repo so Vercel can build without my laptop or vault attached. Authoring is local-first.

On push to `main`, Vercel runs the full build. Static blog pages are served from `dist/blog/` alongside the SPA. No CMS. No separate database.

## Under the hood

- Portfolio UI: React 19, TypeScript, Vite 6
- Blog: Astro 6, static pages, `/blog/rss.xml`
- Markdown: Marked in the SPA; Astro's markdown pipeline for the blog
- Styles: shared design tokens in `shared/styles/` so both layers look like one site
- Analytics: Vercel Analytics, zero extra config

## What I'll write about

Design leadership, product strategy, and the systems that create conditions for creative work.

Add the feed to your reader.
