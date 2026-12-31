import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, compute, clamp, clampScore, clampExplain } from "../src/logic.js";

test("clamp keeps typed numbers in 0..1,000,000 then scores in 0..100", () => {
  assert.equal(clampScore(2000000), 100);
  assert.equal(clampScore(150), 100);
  assert.equal(clampScore(-5), 0);
  assert.equal(clampScore("abc"), 0);
  assert.equal(clampScore(Infinity), 0);
  assert.equal(clamp(NaN, 0, 100), 0);
  assert.match(clampExplain(2000000).reason, /1,000,000 cap/);
  assert.match(clampExplain(150).reason, /100 maximum/);
  assert.match(clampExplain(-1).reason, /below 0/);
  assert.equal(clampExplain(42).clamped, false);
  assert.equal(clampExplain("").clamped, false);
});

test("zero everywhere: score 0, six blockers, explained live", () => {
  const r = compute({ evals: 0, guardrails: 0, observability: 0, gateway: 0, cost: 0, harness: 0 });
  assert.equal(r.score, 0);
  assert.equal(r.verdict, "Not launch ready");
  assert.equal(r.kpis[0][1], 6);
  assert.ok(r.rows.every((row) => row[2] === "Blocker"));
  assert.ok(r.edges.some((e) => /zero/i.test(e)));
});

test("perfect scores: 100, production ready, with an evidence warning", () => {
  const r = compute({ evals: 100, guardrails: 100, observability: 100, gateway: 100, cost: 100, harness: 100 });
  assert.equal(r.score, 100);
  assert.equal(r.verdict, "Production ready");
  assert.ok(r.edges.some((e) => /perfect score/i.test(e)));
});

test("hostile saved or typed values cannot produce NaN or Infinity", () => {
  const r = compute({ evals: 1e12, guardrails: NaN, observability: Infinity, gateway: -50, cost: "x", harness: 250 });
  assert.deepEqual(r.values, { evals: 100, guardrails: 0, observability: 0, gateway: 0, cost: 0, harness: 100 });
  assert.ok(Number.isFinite(r.score) && r.score >= 0 && r.score <= 100);
  for (const row of r.rows) assert.match(row[1], /^\d+\/100$/);
});

test("evals blocker is called out even when the average looks fine", () => {
  const r = compute({ evals: 20, guardrails: 90, observability: 90, gateway: 90, cost: 90, harness: 90 });
  assert.ok(r.score >= 55);
  assert.ok(r.edges.some((e) => /evals are still a blocker/i.test(e)));
});

test("defaults still compute the known verdict", () => {
  const r = compute(CONFIG.defaults);
  assert.equal(r.score, 46);
  assert.equal(r.verdict, "Not launch ready");
  assert.equal(r.rows.length, 6);
});

