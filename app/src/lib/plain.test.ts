// Run with: node --test src/lib/plain.test.ts  (Node 24 strips TS types natively)
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  DETECTOR_PLAIN,
  confidenceBand,
  persistenceText,
  plainMetric,
  rateChange,
} from "./plain.ts";

test("confidenceBand bands", () => {
  assert.equal(confidenceBand(0.0004)?.label, "Very unlikely to be a fluke");
  assert.equal(confidenceBand(0.004)?.label, "Unlikely to be a fluke");
  assert.equal(confidenceBand(0.03)?.label, "Probably real");
  // ROLE_CHANGE rows carry FDR_Q / 2 = 0.075
  assert.equal(confidenceBand(0.075)?.label, "Could still be noise");
  assert.equal(confidenceBand(0.0004)?.level, 3);
  assert.equal(confidenceBand(null), null);
  assert.equal(confidenceBand(undefined), null);
});

test("persistenceText", () => {
  assert.equal(persistenceText(1), "New this week");
  assert.equal(persistenceText(null), "New this week");
  assert.equal(persistenceText(3), "Flagged 3 weeks running");
});

test("rateChange up", () => {
  const r = rateChange(0.61, 2.06)!;
  assert.equal(r.text, "0.61 → 2.1 per game");
  assert.equal(r.multiple, "3.4×");
  assert.equal(r.direction, "up");
});

test("rateChange down", () => {
  const r = rateChange(0.5, 0.3)!;
  assert.equal(r.multiple, "40% less");
  assert.equal(r.direction, "down");
});

test("rateChange flat", () => {
  assert.equal(rateChange(1.0, 1.05)!.direction, "flat");
});

test("rateChange handles zero baseline", () => {
  const r = rateChange(0, 0.4)!;
  assert.equal(r.text, "up from almost none to 0.40 per game");
  assert.equal(r.multiple, null);
  assert.equal(rateChange(null, 1), null);
  assert.equal(rateChange(1, null), null);
});

test("plainMetric", () => {
  assert.equal(plainMetric("key_passes_p90"), "Chances created");
  assert.equal(plainMetric("xg"), "Expected goals (xG)");
  assert.equal(plainMetric("xg_chain"), "Involvement in attacks");
  assert.equal(plainMetric("xg_buildup_p90"), "Involvement in build-up");
  assert.equal(plainMetric("something_new"), "something new");
});

test("DETECTOR_PLAIN", () => {
  assert.equal(DETECTOR_PLAIN("bayesian:shots"), "Rate change · Shots");
  assert.equal(DETECTOR_PLAIN("overperf_vs_xg"), "Scoring above chances");
  assert.equal(DETECTOR_PLAIN("changepoint+mahalanobis"), "Style shift");
  assert.equal(DETECTOR_PLAIN("workload_35d"), "Heavy minutes");
});
