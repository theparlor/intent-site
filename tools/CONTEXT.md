---
title: Intent site tools, context
type: index
maturity: active
created: 2026-12-16
purpose: One line per tool that runs at land or by hand
---
# Tools (tools/)

Parent: `CONTEXT.md` at the repo root. Both files are named in `.agents/repository-policy.json` under `pre_land`, so `session land` runs them, in this order, before anything reaches main.

| Path | What it does |
|---|---|
| `run_tests.py` | The one test command: `python3 tools/run_tests.py`. Runs every `tests/*.test.js` under node, then `tests/test-no-hardcoded-home.sh` and `scripts/test-evolves-not-deprecates.sh`, with Witness and the Workspaces root pointed at an empty temp folder. Exit 0 all passed, 1 a step failed or had nothing to run, 75 it could not judge (no node, or out of time). Its own tests are `tests/run-tests-gate.test.js`. |
| `land_review.py` | Finds the shared land reviewer and runs it against this worktree. It stops a land only while an important finding on the branch has no verdict; a missing or slow reviewer never stops one. The same file is used in every repository, so change the shared copy, not this one. |
