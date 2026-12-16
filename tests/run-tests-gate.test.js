'use strict';
// Tests for tools/run_tests.py, the one test command and the pre-land gate.
// Run: python3 tools/run_tests.py   (or: node --test tests/*.test.js)
//
// Failure these guard: a gate that goes green without judging. On 2026-12-16 the land gate ran
// no test at all, so a broken org blocklist or a broken Witness emitter could land. The gate that
// fixes that is only worth having while it (a) refuses a failing test, (b) refuses when its
// checks have gone missing, (c) says "could not judge" (75) rather than "pass" on a machine
// without node, and (d) never hands the tests the real Witness inbox. Each test below builds a
// small fictional checkout in a temp folder and runs the real runner against it with --root.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const RUNNER = path.join(REPO, 'tools', 'run_tests.py');
const PASSING_TEST = "const test = require('node:test');\ntest('passes', () => {});\n";
const FAILING_TEST = "const test = require('node:test');\nconst assert = require('node:assert/strict');\n" +
  "test('fails on purpose', () => { assert.equal(1, 2); });\n";

function write(p, text) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }

// A fictional checkout holding the three things the runner runs. Each can be swapped or left out.
function makeCheckout(opts) {
  const o = Object.assign({ nodeTest: PASSING_TEST, home: 'exit 0\n', evolves: 'exit 0\n' }, opts || {});
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'is-gate-'));
  fs.mkdirSync(path.join(root, 'tests'), { recursive: true });
  if (o.nodeTest !== null) write(path.join(root, 'tests', 'sample.test.js'), o.nodeTest);
  if (o.home !== null) write(path.join(root, 'tests', 'test-no-hardcoded-home.sh'), o.home);
  if (o.evolves !== null) write(path.join(root, 'scripts', 'test-evolves-not-deprecates.sh'), o.evolves);
  return root;
}

function gate(root, extraEnv) {
  const env = Object.assign({}, process.env, extraEnv || {});
  for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
  const r = spawnSync('python3', [RUNNER, '--root', root], { encoding: 'utf8', env });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

test('all three steps pass: exit 0, and each step is named as run', () => {
  const r = gate(makeCheckout());
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /ok {3}node tests \(1 file\(s\)\)/);
  assert.match(r.out, /ok {3}no hardcoded home path/);
  assert.match(r.out, /ok {3}evolves-not-deprecates detector/);
  assert.match(r.out, /all 3 step\(s\) passed/);
});

test('a failing node test refuses: exit 1, the failing step is named, the later steps still run', () => {
  const r = gate(makeCheckout({ nodeTest: FAILING_TEST }));
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /FAIL node tests/);
  assert.match(r.out, /fails on purpose/, 'the failing test output is shown, not swallowed');
  assert.match(r.out, /ok {3}no hardcoded home path/);
  assert.match(r.out, /1 step\(s\) failed: node tests/);
});

test('a failing shell check refuses: exit 1 for either one', () => {
  const home = gate(makeCheckout({ home: 'echo FAIL hardcoded-home-path; exit 1\n' }));
  assert.equal(home.status, 1, home.out);
  assert.match(home.out, /FAIL no hardcoded home path \(exit 1/);
  const evolves = gate(makeCheckout({ evolves: 'echo detector went blind; exit 1\n' }));
  assert.equal(evolves.status, 1, evolves.out);
  assert.match(evolves.out, /FAIL evolves-not-deprecates detector \(exit 1/);
  assert.match(evolves.out, /detector went blind/);
});

test('nothing to run is never green: no tests/*.test.js, or a missing check file, exits 1', () => {
  const noTests = gate(makeCheckout({ nodeTest: null }));
  assert.equal(noTests.status, 1, noTests.out);
  assert.match(noTests.out, /no tests\/\*\.test\.js/);
  const noCheck = gate(makeCheckout({ evolves: null }));
  assert.equal(noCheck.status, 1, noCheck.out);
  assert.match(noCheck.out, /evolves-not-deprecates detector: its test file is missing/);
});

test('no node on this machine: exit 75 (could not judge), never 0', () => {
  const r = gate(makeCheckout(), { INTENT_SITE_NODE: path.join(os.tmpdir(), 'no-such-dir', 'node') });
  assert.equal(r.status, 75, r.out);
  assert.match(r.out, /node is not installed/);
  assert.doesNotMatch(r.out, /passed/);
});

test('the steps never see the caller\'s Witness or Workspaces: all four variables are replaced with one empty temp folder', () => {
  // The fictional test fails unless every variable was moved off the poisoned value it was
  // started with, and it records what it saw so the shell steps can be checked the same way.
  const seen = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'is-gate-seen-')), 'seen.json');
  const poison = { WITNESS_ROOT: '/poison/witness', WORKSPACES_ROOT: '/poison/workspaces',
    WITNESS_INBOX: '/poison/inbox', WITNESS_MISS_LOG: '/poison/misses.jsonl' };
  const probe = "const test = require('node:test');\nconst assert = require('node:assert/strict');\nconst fs = require('fs');\n" +
    "test('env is sandboxed', () => {\n" +
    "  const got = {};\n" +
    "  for (const k of ['WITNESS_ROOT', 'WORKSPACES_ROOT', 'WITNESS_INBOX', 'WITNESS_MISS_LOG']) got[k] = process.env[k];\n" +
    "  fs.writeFileSync(process.env.GATE_SEEN, JSON.stringify(got));\n" +
    "  for (const k of Object.keys(got)) assert.ok(got[k] && !got[k].startsWith('/poison/'), k + ' leaked: ' + got[k]);\n" +
    "});\n";
  const shellProbe = 'case "$WITNESS_INBOX$WITNESS_ROOT$WORKSPACES_ROOT$WITNESS_MISS_LOG" in *poison*) echo leaked; exit 1;; esac\nexit 0\n';
  const r = gate(makeCheckout({ nodeTest: probe, home: shellProbe, evolves: shellProbe }),
    Object.assign({ GATE_SEEN: seen }, poison));
  assert.equal(r.status, 0, r.out);
  const got = JSON.parse(fs.readFileSync(seen, 'utf8'));
  const parent = path.dirname(got.WITNESS_INBOX);
  for (const k of Object.keys(poison)) {
    assert.equal(path.dirname(got[k]), parent, k + ' is not inside the one temp folder');
  }
  assert.ok(!fs.existsSync(parent), 'the temp folder is removed when the run ends');
});

test('started from inside a node test (NODE_TEST_CONTEXT set), the node step still runs the files', () => {
  // Without the runner dropping NODE_TEST_CONTEXT, a nested `node --test` reports to its parent
  // instead of judging, and a failing file would not fail the step.
  const r = gate(makeCheckout({ nodeTest: FAILING_TEST }), { NODE_TEST_CONTEXT: 'child-v8' });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /FAIL node tests/);
});
