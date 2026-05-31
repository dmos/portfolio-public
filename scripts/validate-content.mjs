#!/usr/bin/env node
/**
 * Validate the content that ships to the site.
 *
 * Runs against the synced `src/content/` (not the vault) so it catches both
 * authoring mistakes AND sync regressions.
 *
 * Exits 1 on any error so prebuild fails fast.
 *
 * Rules:
 *   - Required frontmatter per content type
 *   - No duplicate `id` across published content
 *   - Every ![[image.png]] wiki-link resolves to a file in public/images/case-studies/
 *   - No leftover Obsidian wiki-link to a markdown file (would break at runtime)
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");

const CONTENT_DIR = join(REPO_ROOT, "src", "content");
const IMAGES_DIR = join(REPO_ROOT, "public", "images", "case-studies");
const PROFILE_IMAGES_DIR = join(REPO_ROOT, "public", "images", "profile");

const REQUIRED_CASE_STUDY = ["id", "title", "role", "category", "tldr", "context", "metrics"];
const REQUIRED_EXPERIENCE = ["id", "title", "company", "period", "summary", "highlights"];

const ALLOWED_CATEGORIES = new Set([
  "strategic-vision",
  "research-insights",
  "scaling-orgs",
  "platform-evolution",
  "platform-strategy",
  "product-led-growth",
]);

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

function readMd(absPath) {
  return readFileSync(absPath, "utf8");
}

function listMd(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter(
      (n) =>
        n.endsWith(".md") &&
        !n.startsWith(".") &&
        !n.startsWith("draft ") &&
        !n.startsWith("_")
    )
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

function isHttpUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

function validateCaseStudyModules(rel, fm) {
  if (fm.heroMeta != null && typeof fm.heroMeta !== "object") {
    warn(rel, "heroMeta should be an object");
  }

  if (fm.liveLink != null) {
    if (typeof fm.liveLink !== "object") {
      warn(rel, "liveLink should be an object with label and url");
    } else if (!isHttpUrl(fm.liveLink.url)) {
      warn(rel, 'liveLink.url should start with "http://" or "https://"');
    }
  }

  if (fm.principles != null) {
    if (!Array.isArray(fm.principles?.items)) {
      warn(rel, "principles.items should be an array");
    }
  }

  if (fm.stats != null) {
    if (!Array.isArray(fm.stats?.items)) {
      warn(rel, "stats.items should be an array");
    }
  }

  if (fm.process != null) {
    if (!Array.isArray(fm.process?.steps)) {
      warn(rel, "process.steps should be an array");
    }
  }

  if (fm.mediaHighlights != null && !Array.isArray(fm.mediaHighlights)) {
    warn(rel, "mediaHighlights should be an array");
  }

  if (Array.isArray(fm.mediaHighlights)) {
    for (const [i, item] of fm.mediaHighlights.entries()) {
      if (!item?.image) {
        warn(rel, `mediaHighlights[${i}] missing image filename`);
        continue;
      }
      const imgPath = join(IMAGES_DIR, item.image);
      if (!existsSync(imgPath)) {
        warn(rel, `mediaHighlights[${i}] image not found: ${item.image}`);
      }
    }
  }

  if (fm.nextCase != null) {
    if (!fm.nextCase.id || !fm.nextCase.title) {
      warn(rel, "nextCase requires id and title");
    }
  }
}

function validateImages(rel, body) {
  for (const match of body.matchAll(/!\[\[([^\]]+?)\]\]/g)) {
    const target = match[1].split("|")[0].trim();
    if (target.toLowerCase().endsWith(".md")) {
      err(rel, `wiki-link to markdown file is not supported at runtime: ${target}`);
      continue;
    }
    const imgPath = join(IMAGES_DIR, target);
    if (!existsSync(imgPath)) {
      err(rel, `image not found in public/images/case-studies/: ${target}`);
    }
  }
}

function main() {
  console.log("validate-content: checking src/content/ ...");

  const ids = new Map();

  // Top-level (about, narrative)
  for (const name of ["about.md", "narrative.md"]) {
    const abs = join(CONTENT_DIR, name);
    if (!existsSync(abs)) {
      err(name, "missing top-level content file");
      continue;
    }
    const raw = readMd(abs);
    const { frontmatter, body, parseError } = parseFrontmatter(raw);
    const rel = relFromRoot(abs);
    if (parseError) err(rel, `YAML parse error: ${parseError}`);
    if (!frontmatter) warn(rel, "no frontmatter block (parser will warn at runtime)");
    if (body.trim().length === 0) err(rel, "empty body");
    if (name === "about.md" && frontmatter?.photo) {
      const photoPath = join(PROFILE_IMAGES_DIR, frontmatter.photo);
      if (!existsSync(photoPath)) {
        err(rel, `profile photo not found in public/images/profile/: ${frontmatter.photo}`);
      }
    }
  }

  // Case studies
  for (const abs of listMd(join(CONTENT_DIR, "case-studies"))) {
    const rel = relFromRoot(abs);
    const raw = readMd(abs);
    const { frontmatter, body, parseError } = parseFrontmatter(raw);
    if (parseError) {
      err(rel, `YAML parse error: ${parseError}`);
      continue;
    }
    if (!frontmatter) {
      err(rel, "missing frontmatter");
      continue;
    }
    validateRequired(rel, frontmatter, REQUIRED_CASE_STUDY);
    if (frontmatter.category && !ALLOWED_CATEGORIES.has(frontmatter.category)) {
      warn(rel, `unknown category "${frontmatter.category}" (allowed: ${[...ALLOWED_CATEGORIES].join(", ")})`);
    }
    if (frontmatter.id) {
      const prev = ids.get(frontmatter.id);
      if (prev) err(rel, `duplicate id "${frontmatter.id}" (also in ${prev})`);
      else ids.set(frontmatter.id, rel);
    }
    validateCaseStudyModules(rel, frontmatter);
    validateImages(rel, body);
  }

  // Experience
  for (const abs of listMd(join(CONTENT_DIR, "experience-docs"))) {
    const rel = relFromRoot(abs);
    const raw = readMd(abs);
    const { frontmatter, body, parseError } = parseFrontmatter(raw);
    if (parseError) {
      err(rel, `YAML parse error: ${parseError}`);
      continue;
    }
    if (!frontmatter) {
      err(rel, "missing frontmatter");
      continue;
    }
    validateRequired(rel, frontmatter, REQUIRED_EXPERIENCE);
    if (frontmatter.id) {
      const prev = ids.get(frontmatter.id);
      if (prev) err(rel, `duplicate id "${frontmatter.id}" (also in ${prev})`);
      else ids.set(frontmatter.id, rel);
    }
    validateImages(rel, body);
  }

  // Stray junk in src/content/
  const rootEntries = existsSync(CONTENT_DIR) ? readdirSync(CONTENT_DIR) : [];
  const ALLOWED_ROOT = new Set(["about.md", "narrative.md", "case-studies", "experience-docs", ".gitkeep"]);
  for (const name of rootEntries) {
    if (name.startsWith(".")) continue;
    if (!ALLOWED_ROOT.has(name)) {
      warn(`src/content/${name}`, "unexpected entry in src/content/ (only about.md, narrative.md, case-studies/, experience-docs/ should ship)");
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
    console.log(`validate-content: FAILED (${errors.length} error${errors.length === 1 ? "" : "s"})`);
    process.exit(1);
  }

  console.log(`validate-content: OK (${ids.size} unique ids, ${warnings.length} warning${warnings.length === 1 ? "" : "s"})`);
}

main();
