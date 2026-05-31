#!/usr/bin/env node
/**
 * Merge Astro publishing output into Vite dist/ for unified Vercel deploy.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");
const VITE_DIST = join(REPO_ROOT, "dist");
const ASTRO_DIST = join(REPO_ROOT, "publishing", "dist");

function copyRecursive(src, dest) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) {
      copyRecursive(from, to);
    } else {
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
    }
  }
}

function main() {
  if (!existsSync(VITE_DIST)) {
    console.error("merge-dist: dist/ not found — run vite build first");
    process.exit(1);
  }
  if (!existsSync(ASTRO_DIST)) {
    console.error("merge-dist: publishing/dist/ not found — run build:publishing first");
    process.exit(1);
  }

  copyRecursive(ASTRO_DIST, VITE_DIST);
  console.log(`merge-dist: merged ${ASTRO_DIST} → ${VITE_DIST}`);
}

main();
