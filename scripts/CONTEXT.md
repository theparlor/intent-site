---
title: Intent site scripts, context
type: index
maturity: active
created: 2026-12-16
purpose: One line per script, and which published file each one writes
---
# Scripts (scripts/)

Parent: `CONTEXT.md` at the repo root. Every script here reports one event per run to Witness and carries on unchanged when Witness is missing. Tests for all of them: `python3 tools/run_tests.py`.

| Path | What it does | What it writes |
|---|---|---|
| `sync-signals.js` | Reads signal files from the product repo, holds back anything over the volume thresholds or matching the content rules and the name blocklist, and publishes the rest. Settings come from `sync-config.json`. | The signal sections of `docs/signals.html` and `docs/dogfood.html`, and `held-signals.json` at the root. Never edit those sections by hand: the next sync overwrites them. |
| `engagement_blocklist.cjs` | Builds, at run time and from private sources only, the list of names the sync must never publish. Holds and logs counts, never a name. When it cannot read its sources it throws, and the sync publishes nothing. | Nothing |
| `witness_emit.cjs` | The Node bridge to Witness: appends one event line per run to the Witness inbox. Nothing in it throws, so a reporting failure never changes what the caller does. | One line in the Witness inbox |
| `verify-sync-config.sh` | Checks that the product repo path in `sync-config.json` resolves. Run it before `sync-signals.js`. Exit 0 when it resolves. | Nothing |
| `check-evolves-not-deprecates.sh` | Scans descriptive docs for a bare claim that this site is being deprecated, which contradicts the standing decision that it evolves in place. Exit 0 clean, 1 on drift, 2 when the scan could not run. | Nothing |
| `test-evolves-not-deprecates.sh` | Test for the detector above: proves it still fires on a bare claim and stays quiet on citations, journals and qualified lines. Run by `tools/run_tests.py`. | Nothing |
