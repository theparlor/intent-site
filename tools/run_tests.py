#!/usr/bin/env python3
"""The one test command for this repository, and its pre-land gate.

Run it by hand:  python3 tools/run_tests.py
`session land` runs it too (`.agents/repository-policy.json`, entry "tests (blocklist, witness emit, guards)").

Failure this guards (2026-12-16): the only pre-land entry was the land reviewer, so nothing ran the
tests at land. A change to scripts/sync-signals.js or scripts/engagement_blocklist.cjs that let a
client or engagement name through to the public docs/signals.html, or one that broke the fail-open
Witness emitter, would have landed green. Now a failing test refuses the land.

What runs, in order, all local, no model call and no network:
  1. node --test on every tests/*.test.js (the org blocklist, the Witness emit bridge, this gate's own tests)
  2. tests/test-no-hardcoded-home.sh (no account-specific home path in code or config)
  3. scripts/test-evolves-not-deprecates.sh (the deprecation detector still fires, and only on real drift)

Hermetic: WITNESS_ROOT, WORKSPACES_ROOT, WITNESS_INBOX and WITNESS_MISS_LOG point into one empty
temp folder for every step, so no test run posts to the real Witness inbox or reads the real
Workspaces tree. NODE_TEST_CONTEXT is dropped so the node runner works when this file is itself
started from inside a node test.

Exit status: 0 every step passed. 1 a step failed, a step's file is missing, or there is no
tests/*.test.js to run (a gate that ran nothing is never green). 75 the gate could not finish
judging: node is not installed, or the steps outran the time limit (the session kit retries a 75).
"""
import argparse
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

EX_TEMPFAIL = 75
TIME_LIMIT_S = 150  # for all steps together; the policy entry's own timeout sits above this
NODE_FALLBACKS = ("/opt/homebrew/bin/node", "/usr/local/bin/node", "/usr/bin/node")
SHELL_STEPS = (
    ("no hardcoded home path", "bash", "tests/test-no-hardcoded-home.sh"),
    ("evolves-not-deprecates detector", "sh", "scripts/test-evolves-not-deprecates.sh"),
)


def find_node():
    """node from INTENT_SITE_NODE when set (the tests use it to stand in for a machine without
    node), else from PATH, else from the usual install folders (a scheduled run has a short PATH)."""
    override = os.environ.get("INTENT_SITE_NODE")
    if override is not None:
        return override if os.path.isfile(override) and os.access(override, os.X_OK) else None
    found = shutil.which("node")
    if found:
        return found
    for cand in NODE_FALLBACKS:
        if os.path.isfile(cand) and os.access(cand, os.X_OK):
            return cand
    return None


def run_step(name, cmd, root, env, deadline):
    """Run one step in its own process group. Returns (status, seconds, output);
    status is None when the step outran what was left of the time limit."""
    left = deadline - time.monotonic()
    if left <= 0:
        return None, 0.0, ""
    started = time.monotonic()
    proc = subprocess.Popen(cmd, cwd=str(root), env=env, text=True, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, start_new_session=True)
    try:
        out, _ = proc.communicate(timeout=left)
        return proc.returncode, time.monotonic() - started, out or ""
    except subprocess.TimeoutExpired:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except OSError:
            pass
        out, _ = proc.communicate()
        return None, time.monotonic() - started, out or ""


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Run this repository's tests, hermetic from Witness.")
    ap.add_argument("--root", default=None,
                    help="the checkout to test (default: the one this file is in)")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve() if args.root else Path(__file__).resolve().parents[1]

    node = find_node()
    if node is None:
        print("tests: node is not installed here, so the tests could not run (exit 75)")
        return EX_TEMPFAIL

    node_tests = sorted(p.relative_to(root).as_posix() for p in (root / "tests").glob("*.test.js"))
    steps = []
    if node_tests:
        steps.append(("node tests (%d file(s))" % len(node_tests), [node, "--test"] + node_tests))
    for name, shell, rel in SHELL_STEPS:
        steps.append((name, [shell, rel] if (root / rel).is_file() else None))

    failed = []
    if not node_tests:
        print("tests: FAIL node tests: no tests/*.test.js under %s" % root)
        failed.append("node tests")

    deadline = time.monotonic() + TIME_LIMIT_S
    with tempfile.TemporaryDirectory(prefix="intent-site-tests-") as empty:
        env = dict(os.environ)
        env.pop("NODE_TEST_CONTEXT", None)
        env.update(WITNESS_ROOT=os.path.join(empty, "witness"),
                   WORKSPACES_ROOT=os.path.join(empty, "workspaces"),
                   WITNESS_INBOX=os.path.join(empty, "witness-inbox"),
                   WITNESS_MISS_LOG=os.path.join(empty, "emit-misses.jsonl"))
        for name, cmd in steps:
            if cmd is None:
                print("tests: FAIL %s: its test file is missing" % name)
                failed.append(name)
                continue
            status, secs, out = run_step(name, cmd, root, env, deadline)
            if status is None:
                print("tests: %s did not finish inside the %d s limit (exit 75)" % (name, TIME_LIMIT_S))
                print("\n".join(out.splitlines()[-40:]))
                return EX_TEMPFAIL
            if status == 0:
                print("tests: ok   %s (%.1f s)" % (name, secs))
            else:
                print("tests: FAIL %s (exit %s, %.1f s)" % (name, status, secs))
                print("\n".join(out.splitlines()[-80:]))
                failed.append(name)

    if failed:
        print("tests: %d step(s) failed: %s" % (len(failed), ", ".join(failed)))
        return 1
    print("tests: all %d step(s) passed" % len(steps))
    return 0


if __name__ == "__main__":
    sys.exit(main())
