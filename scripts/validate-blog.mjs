#!/usr/bin/env node
/**
 * Validate blog content that ships to /blog/.
 *
 * Runs against publishing/src/content/blog/ (not the vault) so it catches
 * authoring mistakes and sync regressions before Astro build.
 *
 * Exits 1 on any error so prebuild fails fast.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const BLOG_DIR = join(REPO_ROOT, "publishing", "src", "content", "blog");
const PAGES_DIR = join(REPO_ROOT, "publishing", "src", "content", "pages");
const ABOUT_FILE = join(PAGES_DIR, "about.md");
const IMAGES_DIR = join(REPO_ROOT, "publishing", "public", "images", "blog");

const REQUIRED = ["title", "slug", "pubDate"];
const ALLOWED_FORMATS = new Set(["essay", "talk", "update", "excerpt"]);

const errors = [];
const warnings = [];

function err(rel, msg) {
  errors.push(`  ✗ ${rel}: ${msg}`);
}

function warn(rel, msg) {
  warnings.push(`  · ${rel}: ${msg}`);
}

function parseFrontmatter(raw) {
  const match = raw.match(/^\s*---[\r\n]+([\s\S]*?)[\r\n]+---([\s\S]*)$/);
  if (!match) return { frontmatter: null, body: raw };
  try {
    return { frontmatter: yaml.load(match[1]) || {}, body: match[2] };
  } catch (e) {
    return { frontmatter: null, body: raw, parseError: e.message };
  }
}

function listMd(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => n.endsWith(".md") && !n.startsWith(".") && !n.startsWith("draft "))
    .map((n) => join(dir, n));
}

function relFromRoot(absPath) {
  return absPath.replace(REPO_ROOT + "/", "");
}

function validateRequired(rel, fm, required) {
  for (const key of required) {
    const v = fm[key];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) {
      err(rel, `missing required frontmatter "${key}"`);
    }
  }
}

function validateWikiLinks(rel, body) {
  for (const match of body.matchAll(/!\[\[([^\]]+?)\]\]/g)) {
    const target = match[1].split("|")[0].trim();
    err(rel, `unresolved Obsidian wiki-link (run publish:blog): ![[${target}]]`);
  }
}

function validateBlogImages(rel, body) {
  for (const match of body.matchAll(/!\[[^\]]*\]\((\/images\/blog\/[^)]+)\)/g)) {
    const urlPath = match[1];
    const filename = decodeURIComponent(basename(urlPath));
    const imgPath = join(IMAGES_DIR, filename);
    if (!existsSync(imgPath)) {
      err(rel, `image not found in publishing/public/images/blog/: ${filename}`);
    }
  }
}

function main() {
  console.log("validate-blog: checking publishing/src/content/blog/ ...");

  const posts = listMd(BLOG_DIR);
  const slugs = new Map();

  for (const abs of posts) {
    const rel = relFromRoot(abs);
    const raw = readFileSync(abs, "utf8");
    const { frontmatter, body, parseError } = parseFrontmatter(raw);

    if (parseError) {
      err(rel, `YAML parse error: ${parseError}`);
      continue;
    }
    if (!frontmatter) {
      err(rel, "missing frontmatter");
      continue;
    }

    validateRequired(rel, frontmatter, REQUIRED);

    if (frontmatter.format && !ALLOWED_FORMATS.has(frontmatter.format)) {
      err(rel, `invalid format "${frontmatter.format}" (allowed: ${[...ALLOWED_FORMATS].join(", ")})`);
    }

    if (frontmatter.slug) {
      const prev = slugs.get(frontmatter.slug);
      if (prev) err(rel, `duplicate slug "${frontmatter.slug}" (also in ${prev})`);
      else slugs.set(frontmatter.slug, rel);

      const expectedName = `${frontmatter.slug}.md`;
      if (basename(abs) !== expectedName) {
        warn(rel, `filename "${basename(abs)}" does not match slug "${frontmatter.slug}"`);
      }
    }

    validateWikiLinks(rel, body);
    validateBlogImages(rel, body);

    if (body.trim().length === 0) {
      err(rel, "empty body");
    }
  }

  if (existsSync(ABOUT_FILE)) {
    const rel = relFromRoot(ABOUT_FILE);
    const raw = readFileSync(ABOUT_FILE, "utf8");
    const { frontmatter, body, parseError } = parseFrontmatter(raw);
    if (parseError) err(rel, `YAML parse error: ${parseError}`);
    else if (!frontmatter?.title) err(rel, 'missing required frontmatter "title"');
    else {
      validateWikiLinks(rel, body);
      validateBlogImages(rel, body);
      if (body.trim().length === 0) err(rel, "empty body");
      if (frontmatter.photo) {
        const photoPath = join(IMAGES_DIR, frontmatter.photo);
        if (!existsSync(photoPath)) {
          err(rel, `profile photo not found in publishing/public/images/blog/: ${frontmatter.photo}`);
        }
      }
    }
  }

  if (warnings.length) {
    console.log("");
    console.log("warnings:");
    for (const w of warnings) console.log(w);
  }
  if (errors.length) {
    console.log("");
    console.log("errors:");
    for (const e of errors) console.log(e);
    console.log("");
    console.log(`validate-blog: FAILED (${errors.length} error${errors.length === 1 ? "" : "s"})`);
    process.exit(1);
  }

  const aboutNote = existsSync(ABOUT_FILE) ? ", about page" : "";
  console.log(
    `validate-blog: OK (${posts.length} post${posts.length === 1 ? "" : "s"}${aboutNote}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"})`,
  );
}

main();
