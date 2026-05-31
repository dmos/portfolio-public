<!--
  CASE STUDY MODULE TEMPLATE
  ─────────────────────────
  Fill required fields. Add optional modules by uncommenting/filling blocks below.
  Omit a block entirely = module hidden on the site.

  MODULE CHOICE GUIDE (Diana Taxfix Spain → Alex)
  ───────────────────────────────────────────────
  heroMeta      → Nº1 · MVP PRODUCT LAUNCH · 2022
                  Use: indexed work, launch/MVP stories (e.g. mx10)
                  Skip: internal org cases without a year/tag story

  liveLink      → "Visit Live" CTA
                  Use: shipped product with public URL
                  Skip: NDA, internal-only, strategy work

  principles    → Experience Principles grid (3 pillars)
                  Use: explicit design north stars
                  Skip: principles live inside ## Experience Strategy

  metaStrip     → Industry · Role · Year · Team size
                  Use: recruiters/clients need quick facts
                  Skip: sidebar role is enough

  stats         → Mid-page KPI band (intro + large numbers)
                  Use: hard outcomes (time, growth, conversion)
                  Skip: qualitative-only impact (use metrics[] in sidebar)

  process       → Numbered steps (01, 02, 03…)
                  Use: process is the story (0→1, research-heavy)
                  Skip: timeline already in markdown (see building-rd-design-team)

  mediaHighlights → Caption + screenshot pairs
                  Use: 2–4 feature highlights outside narrative flow
                  Skip: images embedded in ## Problem/Strategy/Results

  credits       → Team acknowledgment
                  Use: large cross-functional team
                  Skip: solo/small team

  nextCase      → Link to next case study
                  Use: guide reader through selected work
                  Skip: index page is enough

  EXISTING STUDY MAPPING
  ──────────────────────
  mx10                      → heroMeta, metaStrip, stats, mediaHighlights
  building-rd-design-team   → stats, process (timeline → process steps)
  product-led-growth        → principles, stats
  differentiating-dev-exp   → principles, mediaHighlights
-->

---
# ── REQUIRED ──
id: your-case-slug
title: Case Title
role: Your Role
category: platform-evolution
tldr: One-sentence pitch (deck).
context: |-
  2–4 sentence lede. Maps to Diana's opening paragraph and the Context box.

metrics:
  - Metric one (sidebar + index card fallback)
  - Metric two

# ── OPTIONAL: heroMeta ──
# heroMeta:
#   index: 1
#   tags: ["MVP PRODUCT LAUNCH"]
#   year: 2022

# ── OPTIONAL: liveLink ──
# liveLink:
#   label: Visit Live
#   url: https://example.com

# ── OPTIONAL: principles ──
# principles:
#   heading: Experience Principles
#   items:
#     - title: Simplicity
#       body: Make it easy to do and understand for everyone.
#     - title: Reassurance
#       body: Give users everything they need to feel confident.
#     - title: Expertise
#       body: Back the experience with domain experts.

# ── OPTIONAL: metaStrip ──
# metaStrip:
#   industry: Fintech
#   year: 2022
#   teamSize: "10+"

# ── OPTIONAL: stats ──
# stats:
#   intro: We helped users file with confidence
#   items:
#     - value: "4.5"
#       label: Months to launch
#     - value: "+1k"
#       label: Sign ups in first days
#     - value: 15x
#       label: Conversion increase since launch

# ── OPTIONAL: process ──
# process:
#   heading: Process
#   steps:
#     - title: Research & Analysis
#       body: Market research, benchmarks, user interviews, and surveys.
#     - title: Service Design & Blueprint
#       body: Mapped the end-to-end service and key touchpoints.
#     - title: Usability Testing
#       body: Validated flows with real users before launch.

# ── OPTIONAL: mediaHighlights ──
# mediaHighlights:
#   - caption: A simple solution for a complex problem
#     image: "Pasted image ....png"
#   - caption: Available from any platform
#     image: "Pasted image ....png"

# ── OPTIONAL: credits ──
# credits: Special thank you to the team who made this possible.

# ── OPTIONAL: nextCase ──
# nextCase:
#   id: other-case-slug
#   title: Next Case Title
---

## Problem

Describe the challenge. Use bullet lists for scannable pain points.

## Experience Strategy

How you approached it. Use ### subsections for capability areas.

## Results

Outcomes and impact. Pair with `stats` frontmatter for large KPI callouts.
