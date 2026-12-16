# Agent handoff: fleet-standards-2026-12-16

- Status: complete
- Provider/agent: claude
- Objective: Close fleet-bar gaps TST-2, STD-1, CTX-1, STD-2: test gate at land, product class, folder indexes, banned glyphs
- Worktree and branch: `../intent-site-wt-2026-12-16-fleet-standards-2026-12-16`, `agent/claude/2026-12-16-fleet-standards-2026-12-16`
- Base and head commits: base `5c3ff4b`; head recorded at merge.
- Owned paths: `tools`, `tests`, `.agents/repository-policy.json`, `CONTEXT.md`, `CLAUDE.md`, `scripts/CONTEXT.md`, `tasks/CONTEXT.md`, `posts/CONTEXT.md`, `.intent/CONTEXT.md`
- Changed paths: `tools/run_tests.py` (new), `tests/run-tests-gate.test.js` (new), `.agents/repository-policy.json`, `CONTEXT.md`, `CLAUDE.md`, and new `CONTEXT.md` in `scripts/`, `tests/`, `tools/`, `tasks/`, `posts/`, `.intent/`
- Canonical inputs: the fleet bar of 2026-12-16 (session kit 49) and this repo's audit against it
- Generated outputs: none
- External reads: the reference gate in org-design-tooling (`tools/pre_land_tests.py`) and the glyph table beside the file-glyph-lint hook, both read only
- External writes: none
- Checks and results: `python3 tools/run_tests.py` exit 0 (3 node test files, the home-path check, the detector test). `node --test tests/run-tests-gate.test.js` 7 pass, 0 fail, 0 skipped. A copy of the runner with the NODE_TEST_CONTEXT line removed went green on a failing test, so that line is load-bearing and its test catches the loss. `agent_repo_audit.py --check` OK, no findings. `portability-check` ok. No banned glyph left in `CONTEXT.md` or `CLAUDE.md`; the session-kit block in `CLAUDE.md` is byte-identical. Today's Witness store and inbox hold no test event from these runs.
- Decisions made: (1) The test gate is `tools/run_tests.py`, first in `pre_land` with a 180 s timeout, and it is also the one documented test command. (2) It exits 75, not 0, when node is missing, so a machine without node cannot land a change untested. (3) `product_class` is `composite`; tracing and dashboards are waivered with the reason in `CONTEXT.md`. (4) `docs/`, `.agents/`, `.github/` and `.claude/` are indexed from the root `CONTEXT.md` and get no index file of their own: `docs/` is served publicly as it is, `.agents/` belongs to the kit, and the reference repos index the other two the same way.
- Signal: none, each decision is written where a reader will meet it (the runner's docstring, the `CONTEXT.md` frontmatter and folder table, `CLAUDE.md`), and the one gap left open, the GitHub-side jobs that report nothing to Witness, is already SIG-INTENTSITE-2026-09-26-witness-emit-coverage.
- Unresolved risks or decisions: The daily freshness workflow still reports nothing to Witness. It needs a fleet decision on how a GitHub-hosted run reaches the Witness inbox (SIG-INTENTSITE-2026-09-26-witness-emit-coverage).
- Safest next action: none needed for this change. When the fleet picks a path for CI runs to reach Witness, wire `freshness-check.yml` to it.
