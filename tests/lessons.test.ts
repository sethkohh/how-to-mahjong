import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS } from "../lib/lessons.ts";
import { judge } from "../lib/mahjong.ts";

const steps = LESSONS.flatMap((l) => l.steps);
const questions = steps.filter((s) => s.kind !== "teach");

for (const s of steps) {
  if (s.kind === "hu") test(`hand ${s.id} is ${s.expect ? "hu" : "not hu"}`, () => {
    assert.equal(s.hand.tiles.length, 14);
    assert.equal(judge(s.hand).canHu, s.expect);
  });
  const tiles = s.kind === "hu" ? s.hand.tiles : (s.groups ?? []).flat();
  test(`no more than 4 of a tile: ${JSON.stringify(tiles)}`, () => {
    for (const t of tiles) assert.ok(tiles.filter((x) => x === t).length <= 4);
  });
}
test("question ids are unique", () => assert.equal(new Set(questions.map((q) => q.id)).size, questions.length));
