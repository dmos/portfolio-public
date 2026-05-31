#!/usr/bin/env node
/**
 * Vault → site content sync.
 *
 * Whitelisted copy from the Obsidian vault into:
 *   - src/content/                 (markdown consumed by import.meta.glob)
 *   - public/images/case-studies/  (images referenced via ![[...]] wiki-links)
 *
 * What ships:
 *   - about.md, narrative.md   (top-level)
 *   - case-studies/*.md        (excluding files starting with "draft " or "_")
 *   - experience-docs/*.md     (excluding files starting with "draft " or "_")
 *   - Images referenced by the above via ![[Filename.ext]] wiki-links
 *
 * What never ships:
 *   - _private/, case-study-docs/, case-studies-elevated/, CV-versions/, online/
 *   - .DS_Store, dotfiles, README.md
 *   - Any root-level markdown not in the explicit allowlist
 *
 * Configuration:
 *   VAULT_PATH   path to the Obsidian vault portfolio folder (required to sync)
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, copyFileSync } from "node:fs";
import { dirname, join, relative, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const VAULT_PATH = process.env.VAULT_PATH?.trim() || "";

const CONTENT_DEST = join(REPO_ROOT, "src", "content");
const IMAGES_DEST = join(REPO_ROOT, "public", "images", "case-studies");
const PROFILE_IMAGES_DEST = join(REPO_ROOT, "public", "images", "profile");

const FRONTMATTER_RE = /^\s*---[\r\n]+([\s\S]*?)[\r\n]+---([\s\S]*)$/;

const TOP_LEVEL_FILES = ["about.md", "narrative.md"];
const CONTENT_DIRS = ["case-studies", "experience-docs"];

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg"]);
const WIKI_LINK_RE = /!\[\[([^\]]+?)\]\]/g;

function fail(msg) {
  console.error(`sync-content: ${msg}`);
  process.exit(1);
}

function isDraftName(name) {
  return name.startsWith("draft ") || name.startsWith("_");
}

function ensureDir(p) {
  mkdirSync(p, { recursive: true });
}

function resetDir(p) {
  if (existsSync(p)) rmSync(p, { recursive: true, force: true });
  ensureDir(p);
}

function listMarkdown(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => n.endsWith(".md"))
    .filter((n) => !isDraftName(n))
    .filter((n) => !n.startsWith("."))
    .map((n) => join(dir, n));
}

function parseFrontmatter(raw) {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) return { fm: {}, body: raw };
  try {
    return { fm: yaml.load(match[1]) || {}, body: match[2] };
  } catch {
    return { fm: {}, body: raw };
  }
}

function findVaultImage(filename) {
  const candidates = [
    join(VAULT_PATH, filename),
    join(VAULT_PATH, "case-studies", filename),
    join(VAULT_PATH, "experience-docs", filename),
    join(VAULT_PATH, "attachments", filename),
    join(VAULT_PATH, "images", filename),
    join(VAULT_PATH, "..", "assets", filename),
  ];
  for (const c of candidates) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

function extractImageRefs(markdown) {
  const refs = new Set();
  for (const match of markdown.matchAll(WIKI_LINK_RE)) {
    const target = match[1].split("|")[0].trim();
    const ext = target.slice(target.lastIndexOf(".")).toLowerCase();
    if (IMAGE_EXTS.has(ext)) refs.add(target);
  }
  return refs;
}

function copyMarkdown(srcAbs, destAbs) {
  ensureDir(dirname(destAbs));
  copyFileSync(srcAbs, destAbs);
}

function copyImage(srcAbs, filename) {
  ensureDir(IMAGES_DEST);
  copyFileSync(srcAbs, join(IMAGES_DEST, filename));
}

function copyProfileImage(srcAbs, filename) {
  ensureDir(PROFILE_IMAGES_DEST);
  copyFileSync(srcAbs, join(PROFILE_IMAGES_DEST, filename));
}

function main() {
  if (!VAULT_PATH) {
    console.log("sync-content: VAULT_PATH not set — skipping sync");
    console.log("sync-content: building from committed src/content/ and public/images/case-studies/");
    console.log('sync-content: example: VAULT_PATH="$HOME/path/to/vault" npm run sync:content');
    return;
  }
  if (!existsSync(VAULT_PATH)) {
    console.log(`sync-content: VAULT_PATH not found (${VAULT_PATH})`);
    console.log("sync-content: skipping sync — building from committed src/content/ and public/images/case-studies/");
    return;
  }

  console.log(`Vault: ${VAULT_PATH}`);
  console.log(`Repo:  ${REPO_ROOT}`);

  resetDir(CONTENT_DEST);
  resetDir(IMAGES_DEST);
  resetDir(PROFILE_IMAGES_DEST);

  let mdCount = 0;
  let bytesMd = 0;
  const imageRefs = new Set();
  const missingImages = new Set();
  const seenIds = new Map();

  const toCopy = [];

  for (const name of TOP_LEVEL_FILES) {
    const src = join(VAULT_PATH, name);
    if (!existsSync(src)) {
      console.warn(`  skip missing top-level file: ${name}`);
      continue;
    }
    toCopy.push({ src, dest: join(CONTENT_DEST, name), rel: name });
  }

  for (const dir of CONTENT_DIRS) {
    const srcDir = join(VAULT_PATH, dir);
    for (const src of listMarkdown(srcDir)) {
      const name = basename(src);
      toCopy.push({
        src,
        dest: join(CONTENT_DEST, dir, name),
        rel: `${dir}/${name}`,
      });
    }
  }

  for (const { src, dest, rel } of toCopy) {
    const raw = readFileSync(src, "utf8");

    const idMatch = raw.match(/^id:\s*"?([^"\n]+?)"?\s*$/m);
    if (idMatch) {
      const id = idMatch[1].trim();
      const existing = seenIds.get(id);
      if (existing) {
        console.warn(`  duplicate frontmatter id "${id}": ${existing} and ${rel}`);
      } else {
        seenIds.set(id, rel);
      }
    }

    for (const filename of extractImageRefs(raw)) {
      imageRefs.add(filename);
    }

    copyMarkdown(src, dest);
    mdCount += 1;
    bytesMd += statSync(src).size;
    console.log(`  md   ${rel}`);
  }

  let imgCount = 0;
  let bytesImg = 0;
  for (const filename of imageRefs) {
    const src = findVaultImage(filename);
    if (!src) {
      missingImages.add(filename);
      continue;
    }
    copyImage(src, filename);
    imgCount += 1;
    bytesImg += statSync(src).size;
    console.log(`  img  ${filename}`);
  }

  console.log("");
  console.log(`Synced ${mdCount} markdown file(s)  ${formatBytes(bytesMd)}`);
  console.log(`Synced ${imgCount} image(s)         ${formatBytes(bytesImg)}`);

  if (missingImages.size > 0) {
    console.warn("");
    console.warn(`Missing images referenced in content (${missingImages.size}):`);
    for (const f of missingImages) console.warn(`  ! ${f}`);
  }

  const aboutPath = join(CONTENT_DEST, "about.md");
  if (existsSync(aboutPath)) {
    const { fm } = parseFrontmatter(readFileSync(aboutPath, "utf8"));
    const photo = typeof fm.photo === "string" ? fm.photo.trim() : "";
    if (photo) {
      const src = findVaultImage(photo);
      if (!src) {
        console.warn(`  ! profile photo not found in vault: ${photo}`);
      } else {
        copyProfileImage(src, basename(photo));
        console.log(`  profile  ${photo}`);
      }
    }
  }
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

main();
