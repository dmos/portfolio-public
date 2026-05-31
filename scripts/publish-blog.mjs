#!/usr/bin/env node
/**
 * Vault → publishing/blog content sync.
 *
 * Copies markdown with publish: true from the Obsidian vault into:
 *   - publishing/src/content/blog/
 *   - publishing/public/images/blog/
 *
 * Configuration:
 *   VAULT_PATH        path to Obsidian vault (required to sync)
 *   BLOG_VAULT_DIR    subfolder to scan (default: content)
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  copyFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve, basename, relative } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const VAULT_PATH = process.env.VAULT_PATH?.trim() || "";
const BLOG_VAULT_DIR = process.env.BLOG_VAULT_DIR?.trim() || "content";
const BLOG_ABOUT_VAULT_FILE = process.env.BLOG_ABOUT_VAULT_FILE?.trim() || "";

const BLOG_DEST = join(REPO_ROOT, "publishing", "src", "content", "blog");
const PAGES_DEST = join(REPO_ROOT, "publishing", "src", "content", "pages");
const ABOUT_DEST = join(PAGES_DEST, "about.md");
const IMAGES_DEST = join(REPO_ROOT, "publishing", "public", "images", "blog");

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg"]);
const WIKI_LINK_RE = /!\[\[([^\]]+?)\]\]/g;
const FRONTMATTER_RE = /^\s*---[\r\n]+([\s\S]*?)[\r\n]+---([\s\S]*)$/;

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

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function listMarkdownRecursive(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listMarkdownRecursive(abs, base));
    } else if (entry.isFile() && entry.name.endsWith(".md") && !isDraftName(entry.name)) {
      out.push({ abs, rel: relative(base, abs) });
    }
  }
  return out;
}

function findVaultImage(filename) {
  const roots = [
    VAULT_PATH,
    join(VAULT_PATH, BLOG_VAULT_DIR),
    join(VAULT_PATH, "attachments"),
    join(VAULT_PATH, "images"),
    join(VAULT_PATH, "case-studies"),
    join(VAULT_PATH, "..", "assets"),
  ];
  for (const root of roots) {
    const direct = join(root, filename);
    if (existsSync(direct) && statSync(direct).isFile()) return direct;
  }
  return null;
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

function slugify(name) {
  return basename(name, ".md")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapToBlogSchema(fm, body, filename) {
  const publish = fm.publish === true || fm.publish === "true";
  if (!publish) return null;

  const slug = (fm.slug || slugify(filename)).trim();
  const title = fm.title || slug;
  const pubDate = fm.date || fm.pubDate || new Date().toISOString().slice(0, 10);

  const out = {
    title,
    slug,
    description: fm.subtitle || fm.description || undefined,
    pubDate,
    updatedDate: fm.updated || fm.updatedDate || undefined,
    series: fm.series || undefined,
    format: fm.format || "essay",
    category: fm.category || undefined,
    tags: Array.isArray(fm.tags) ? fm.tags : fm.tags ? [fm.tags] : [],
    origin: fm.origin || undefined,
    draft: fm.draft === true || fm.draft === "true" ? true : false,
  };

  const cleaned = Object.fromEntries(
    Object.entries(out).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)),
  );

  const yamlBody = yaml.dump(cleaned, { lineWidth: -1, noRefs: true }).trim();
  const processedBody = rewriteWikiImages(body.trim());
  return `---\n${yamlBody}\n---\n\n${processedBody}\n`;
}

function rewriteWikiImages(markdown) {
  return markdown.replace(WIKI_LINK_RE, (_m, target) => {
    const filename = target.split("|")[0].trim();
    const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
    if (!IMAGE_EXTS.has(ext)) return _m;
    const encoded = basename(filename).split("/").map(encodeURIComponent).join("/");
    return `![${basename(filename)}](/images/blog/${encoded})`;
  });
}

function extractImageRefs(markdown) {
  const refs = new Set();
  for (const match of markdown.matchAll(WIKI_LINK_RE)) {
    const target = match[1].split("|")[0].trim();
    const ext = target.slice(target.lastIndexOf(".")).toLowerCase();
    if (IMAGE_EXTS.has(ext)) refs.add(basename(target));
  }
  return refs;
}

function resolveAboutVaultPath() {
  if (BLOG_ABOUT_VAULT_FILE && existsSync(BLOG_ABOUT_VAULT_FILE)) {
    return BLOG_ABOUT_VAULT_FILE;
  }
  const candidates = [
    join(VAULT_PATH, "../content/drafts/substack-about-page.md"),
    join(VAULT_PATH, "content/drafts/substack-about-page.md"),
  ];
  return candidates.find((p) => existsSync(p)) || null;
}

function mapToAboutSchema(fm, body) {
  const taglineMatch = body.match(/## Smoke and mirrors\s*\n+\s*([^\n]+)/i);
  const description =
    fm.subtitle ||
    fm.description ||
    taglineMatch?.[1]?.trim() ||
    "About Smoke and Mirrors — writing on design leadership by Alex Zeh.";

  const out = {
    title: "About",
    description,
  };

  if (typeof fm.photo === "string" && fm.photo.trim()) out.photo = fm.photo.trim();
  if (typeof fm.photoAlt === "string" && fm.photoAlt.trim()) out.photoAlt = fm.photoAlt.trim();
  if (typeof fm.photoCaption === "string" && fm.photoCaption.trim()) out.photoCaption = fm.photoCaption.trim();

  const yamlBody = yaml.dump(out, { lineWidth: -1, noRefs: true }).trim();
  const processedBody = rewriteWikiImages(body.trim());
  return `---\n${yamlBody}\n---\n\n${processedBody}\n`;
}

function syncAboutPage(imageRefs) {
  const aboutPath = resolveAboutVaultPath();
  if (!aboutPath) {
    console.log("  about  (no vault source — using committed pages/about.md)");
    return 0;
  }

  ensureDir(PAGES_DEST);
  const raw = readFileSync(aboutPath, "utf8");
  const { fm, body } = parseFrontmatter(raw);
  writeFileSync(ABOUT_DEST, mapToAboutSchema(fm, body), "utf8");
  for (const ref of extractImageRefs(raw)) imageRefs.add(ref);
  if (typeof fm.photo === "string" && fm.photo.trim()) imageRefs.add(basename(fm.photo.trim()));
  const bytes = statSync(ABOUT_DEST).size;
  console.log(`  about  ${relative(VAULT_PATH, aboutPath)} → pages/about.md  ${formatBytes(bytes)}`);
  return bytes;
}

function main() {
  if (!VAULT_PATH) {
    console.log("publish-blog: VAULT_PATH not set — skipping sync");
    console.log("publish-blog: building from committed publishing/src/content/blog/");
    console.log('publish-blog: example: VAULT_PATH="$HOME/path/to/vault" npm run publish:blog');
    return;
  }
  if (!existsSync(VAULT_PATH)) {
    console.log(`publish-blog: VAULT_PATH not found (${VAULT_PATH}) — skipping sync`);
    console.log("publish-blog: building from committed publishing/src/content/blog/");
    return;
  }

  const sourceDir = join(VAULT_PATH, BLOG_VAULT_DIR);
  console.log(`Vault: ${VAULT_PATH}`);
  console.log(`Scan:  ${sourceDir}`);

  resetDir(BLOG_DEST);
  resetDir(IMAGES_DEST);

  const imageRefs = new Set();
  let synced = 0;
  let skipped = 0;
  let bytesMd = 0;

  if (!existsSync(sourceDir)) {
    console.warn(`publish-blog: scan directory not found (${sourceDir}) — no posts synced`);
  } else {
    const candidates = listMarkdownRecursive(sourceDir);

    for (const { abs, rel } of candidates) {
      const raw = readFileSync(abs, "utf8");
      const { fm, body } = parseFrontmatter(raw);
      const mapped = mapToBlogSchema(fm, body, basename(abs));
      if (!mapped) {
        skipped += 1;
        continue;
      }

      for (const ref of extractImageRefs(raw)) imageRefs.add(ref);

      const slug = fm.slug || slugify(basename(abs));
      const dest = join(BLOG_DEST, `${slug}.md`);
      writeFileSync(dest, mapped, "utf8");
      synced += 1;
      bytesMd += statSync(dest).size;
      console.log(`  md   ${rel} → blog/${slug}.md`);
    }
  }

  bytesMd += syncAboutPage(imageRefs);

  let imgCount = 0;
  let bytesImg = 0;
  const missing = new Set();
  for (const filename of imageRefs) {
    const src = findVaultImage(filename);
    if (!src) {
      missing.add(filename);
      continue;
    }
    copyFileSync(src, join(IMAGES_DEST, basename(filename)));
    imgCount += 1;
    bytesImg += statSync(src).size;
    console.log(`  img  ${filename}`);
  }

  console.log("");
  console.log(`Synced ${synced} blog post(s), skipped ${skipped} without publish:true  ${formatBytes(bytesMd)}`);
  console.log(`Synced ${imgCount} image(s)         ${formatBytes(bytesImg)}`);

  if (missing.size > 0) {
    console.warn("");
    console.warn(`Missing images (${missing.size}):`);
    for (const f of missing) console.warn(`  ! ${f}`);
  }
}

main();
