---
title: Intent site tests, context
type: index
maturity: active
created: 2026-12-16
purpose: One line per test file, and the failure each one guards
---
# Tests (tests/)

Parent: `CONTEXT.md` at the repo root. Run all of them with `python3 tools/run_tests.py`, which points Witness and the Workspaces root at an empty temp folder first. `session land` runs the same command and refuses the land on a failure. Every name and engagement inside the tests is fictional.

| Path | What it tests | Failure it guards |
|---|---|---|
| `org-blocklist.test.js` | `scripts/engagement_blocklist.cjs` and the way `scripts/sync-signals.js` uses it | A client or engagement name reaching the public signals page |
| `witness-emit.test.js` | `scripts/witness_emit.cjs` and the Witness reporting in the sync and the two guard scripts | An event missing its required fields, or a Witness failure changing a script's exit status, output or written files |
| `run-tests-gate.test.js` | `tools/run_tests.py`, against small fictional checkouts | A test gate that reports a pass without judging: on a failing test, on a missing check, on a machine without node, or with the real Witness inbox handed to the tests |
| `test-no-hardcoded-home.sh` | Every tracked code and config file | A path that names one account's home folder, which resolves to nothing on another machine |

The detector test `scripts/test-evolves-not-deprecates.sh` sits beside the script it tests and runs in the same command.
