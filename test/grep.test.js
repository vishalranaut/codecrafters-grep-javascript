const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const program = require.resolve("../app/main.js");

function run(args, input = "") {
  return spawnSync(process.execPath, [program, ...args], { input, encoding: "utf8" });
}

test("single metacharacters use pattern semantics", () => {
  assert.equal(run(["-E", "."], "x").status, 0);
  assert.equal(run(["-E", "."], "\n").status, 1);
});

test("matching preserves surrounding spaces", () => {
  assert.equal(run(["-E", "^ x $"], " x \n").status, 0);
  assert.equal(run(["-E", "^x$"], " x ").status, 1);
});

test("anchors apply independently to each input line", () => {
  assert.equal(run(["-E", "^two$"], "one\ntwo\nthree\n").status, 0);
  assert.equal(run(["-E", "^$"], "one\n").status, 1);
  assert.equal(run(["-E", "^$"], "\n").status, 0);
});

test("invalid arguments and patterns have distinct error status", () => {
  for (const args of [["-E"], ["-Q", "x"], ["-E", "["]]) {
    const result = run(args);
    assert.equal(result.status, 2);
    assert.ok(result.stderr.trim());
    assert.equal(result.stdout, "");
  }
});

test("match and miss only set exit status", () => {
  for (const [input, status] of [["abc2", 0], ["abc", 1]]) {
    const result = run(["-E", "\\d"], input);
    assert.equal(result.status, status);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "");
  }
});
