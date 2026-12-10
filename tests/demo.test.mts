import { strict as assert } from "node:assert";
import { test } from "node:test";
import { coverage, local, sampleJd, scenario } from "../src/lib/demo-data.ts";
import { parseInternshipJd } from "../src/lib/jd-parser.ts";
import { evidenceFor } from "../src/lib/workflows.ts";

test("each scenario adjusts quarters and uses FY26 for year-over-year growth", () => {
  assert.equal(scenario("compute", 15).adjusted[1], 8.17);
  for (const topic of ["compute", "cloud", "networking"] as const) {
    const base = scenario(topic, 0);
    assert.deepEqual(base.adjusted, coverage[topic].forecast);
    assert.ok(scenario(topic, -15).total < base.total && base.total < scenario(topic, 15).total);
    const priorTotal = coverage[topic].actual.reduce((left, right) => left + right);
    assert.equal(base.growth, (base.total / priorTotal - 1) * 100);
  }
});

test("a brief only draws from selected topic evidence and deduplicates source IDs", () => {
  assert.deepEqual(evidenceFor("compute", ["s1", "s1", "s2", "bad"]).map(source => source.id), ["s1"]);
  assert.deepEqual(evidenceFor("compute", []), []);
});

test("the original parser extracts firm, role and deadline in both sample languages", () => {
  for (const lang of ["en", "zh"] as const) {
    const result = parseInternshipJd(local(sampleJd, lang), "2026-12-11");
    assert.equal(result.company, "Glenhaven Securities");
    assert.match(result.roleTitle ?? "", /TMT/);
    assert.equal(result.deadline, "2027-01-15");
  }
});
