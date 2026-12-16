---
title: Intent Site
type: framework
maturity: active
created: 2026-05-20
updated: 2026-12-16
summary: "Marketing and documentation site for the Intent framework. One site in four zones (Hypothesis, System, Build, Proof), 34 HTML files at the top of docs/, deployed at theparlor.github.io/intent-site, plus the Node and shell scripts that sync signals into it and guard what goes public. Phases 0 to 8 complete; Phase 9 (Governance Hardening) in progress."
depth_score: 2
depth_signals:
  file_size_kb: 1.7
  content_chars: 1481
  entity_count: 0
  slide_count: 0
  sheet_count: 0
  topic_count: 0
  has_summary: 1
vocab_density: 0.00
pipeline_position: marketing / external documentation
architecture: static-html
product_class: composite  # a document-shaped static site in docs/ plus code-shaped Node and shell scripts
baseline_compliance:
  tdd: applicable  # scripts/ is covered by tests/, run by python3 tools/run_tests.py and at every land
  observability: applicable  # each script run reports one event to Witness (scripts/witness_emit.cjs, or the bash snippet in the shell scripts)
  distributed_tracing: waivered  # single-process local scripts and static pages, so there is no request path to trace
  operational_dashboards: waivered  # a static site has no running service to watch; a daily workflow checks page freshness
  rationale: "Tracing and dashboards are waivered because the site is static pages plus single-process local scripts, with no running service and no request that crosses processes."
port_verbs:
  - publish
  - audit-contracts
  - sync-content
owner: brien
phase: 9 (governance hardening)
---
# Intent Site

Public marketing and documentation site for the Intent framework.

**Full spec:** see `CLAUDE.md` in this directory.
**Execution plan:** `tasks/ROADMAP.md`
**Live site:** https://theparlor.github.io/intent-site/
**Repo:** github.com/theparlor/intent-site
**Product repo:** github.com/theparlor/intent

## Run the tests

`python3 tools/run_tests.py` is the one test command. It runs every `tests/*.test.js` under node, then the two shell checks, with Witness and the Workspaces root pointed at an empty temp folder. `session land` runs the same file and refuses the land when a test fails.

## Folders

| Folder | What it holds | Index |
|--------|---------------|-------|
| `docs/` | The published site: GitHub Pages serves this folder as it is. 34 HTML pages with a `.meta.yml` sidecar beside most of them, `styles.css`, `diagrams/` (Mermaid sources), `examples/`, `archive/` (three earlier versions of the site, frozen) and `visual-brief-app/` (a built React app). It has no index file of its own because everything in it is served publicly. | this file |
| `scripts/` | The signal sync, the name blocklist it uses, the Witness bridge and two guard scripts | `scripts/CONTEXT.md` |
| `tests/` | Node and shell tests for `scripts/` and for the test runner | `tests/CONTEXT.md` |
| `tools/` | The test runner and the land reviewer's caller | `tools/CONTEXT.md` |
| `tasks/` | The roadmap and one task spec per piece of site work | `tasks/CONTEXT.md` |
| `posts/` | Long-form posts drafted in markdown before they become pages | `posts/CONTEXT.md` |
| `.intent/` | The site's own purpose statement, decisions, signals, specs, critiques and retirement records | `.intent/CONTEXT.md` |
| `.agents/` | The session kit: one worktree per session, handoffs, task records, hooks and `repository-policy.json`. Installed and updated by the kit; read `.agents/SESSIONS.md`. | `.agents/SESSIONS.md` |
| `.github/` | Two workflows. `freshness-check.yml` runs daily, compares the site with the product repo, updates `.freshness-state.json` and opens an issue on drift. `portability.yml` is the kit's backstop for the portability check. | this file |
| `.claude/` | `launch.json`: serves `docs/` on a local port for preview | this file |

## Generated files: change the script, not the page

`scripts/sync-signals.js` rewrites the signal sections of `docs/signals.html` and `docs/dogfood.html`, and writes `held-signals.json`. A hand edit to those sections is overwritten by the next sync. The daily freshness workflow writes `.freshness-state.json`.

## Files at the root

| File | Role |
|------|------|
| `CLAUDE.md` | Full development continuity guide. Read it first. |
| `README.md` | Site development guide |
| `ARCHITECTURE.md` | The information architecture, how each claim traces to the product repo, and the deploy chain |
| `CHANGELOG.md` | Dated record of site changes |
| `site-ia.md` | Information architecture specification |
| `site-spec.md` | Page inventory and baselines |
| `site-contracts.md` | Verifiable assertions about the site |
| `content-map.md` | Maps each site claim to its source in the product repo |
| `products-taxonomy.yaml` | The product list behind the Products tab of the work-system page |
| `sync-config.json` | Settings for the signal sync: volume thresholds, content rules, where the product repo is |
| `held-signals.json` | Signals the sync is holding back. Written by `scripts/sync-signals.js`. |
| `.freshness-state.json` | Last product-repo state the freshness workflow saw. Written by the workflow. |

## Status

Phases 0 to 8 complete. Phase 9 (Governance Hardening) in progress. Phase 10 (Worldview Refresh) was executed on 2026-06-05 and Phase 11 (Ground-Truth Refresh) on 2026-07-19. The live state is `tasks/ROADMAP.md`.
