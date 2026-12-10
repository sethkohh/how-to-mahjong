import assert from "node:assert/strict";
import { test } from "node:test";
import { CERTS, earnedCerts } from "../lib/certs.ts";
import { LESSONS } from "../lib/lessons.ts";

const ids = LESSONS.map((l) => l.id);
const earned = (done: string[]) => earnedCerts(done).map((c) => c.short);

test("every part of the syllabus has a cert, in the same order", () => {
  assert.deepEqual([...new Set(LESSONS.map((l) => l.part))], CERTS.map((c) => c.part));
});
test("certs are earned one part at a time", () => {
  assert.deepEqual(earned([]), []);
  assert.deepEqual(earned(ids.slice(0, 4)), []);
  assert.deepEqual(earned(ids.slice(0, 5)), ["PSLE"]);
  assert.deepEqual(earned(ids.slice(0, -1)), ["PSLE", "O Level", "Degree"]);
  assert.deepEqual(earned(ids), ["PSLE", "O Level", "Degree", "PhD"]);
});
test("jumping straight to the exam earns nothing", () => {
  assert.deepEqual(earned(["final"]), []);
});
