const test = require("node:test");
const assert = require("node:assert/strict");
const { check } = require("../src/check");
const { approve, isApproved } = require("../src/approval");
const record = require("../examples/facts.json");
const approach = require("../examples/approach.json");

for (const c of require("./cases.json")) {
  test(`checker ${c.name}`, () => {
    const rules = check({ paragraphs: [c.paragraph] }, record).map((p) => p.rule);
    assert.deepEqual(rules, c.expect);
  });
}

test("the example draft passes", () => {
  assert.deepEqual(check(require("../examples/draft.json"), record), []);
});

test("nothing is approved by default", () => {
  assert.equal(isApproved(approach, null), false);
});

test("approval ends when the approach changes", () => {
  const approval = approve(approach, "Reviewer");
  assert.equal(isApproved(approach, approval), true);
  assert.equal(isApproved({ ...approach, plan: "Something else" }, approval), false);
});
