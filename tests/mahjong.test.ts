import test from "node:test";
import assert from "node:assert/strict";
import { judge, findShapes, type Hand, type Wind, type Bonus } from "../lib/mahjong.ts";

const hand = (tiles: string, seat: Wind = "E", round: Wind = "E", bonus: Bonus[] = []): Hand =>
  ({ tiles: tiles.split(" "), seat, round, bonus });
const total = (h: Hand) => { const v = judge(h); return v.canHu ? v.total : v.why; };

const CHICKEN = "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p";

test("complete hand with no tai cannot hu", () => assert.equal(total(hand(CHICKEN)), "no-tai"));
test("dragon pong gives 1 tai", () => assert.equal(total(hand("1m 2m 3m 5p 5p 5p 7s 8s 9s Z Z Z 2s 2s")), 1));
test("a wind that is neither seat nor round gives nothing", () =>
  assert.equal(total(hand("W W W 3m 4m 5m 4s 5s 6s 1p 2p 3p 8p 8p")), "no-tai"));
test("seat wind gives 1, seat and round wind together give 2", () => {
  const t = "S S S 3p 4p 5p 6s 7s 8s 2m 2m 2m 9m 9m";
  assert.equal(total(hand(t, "S", "E")), 1);
  assert.equal(total(hand(t, "S", "S")), 2);
});
test("only your own flower counts, any animal counts", () => {
  assert.equal(total(hand(CHICKEN, "S", "E", [{ flower: 3 }])), "no-tai");
  assert.equal(total(hand(CHICKEN, "S", "E", [{ flower: 2 }])), 1);
  assert.equal(total(hand(CHICKEN, "S", "E", [{ animal: "cat" }])), 1);
});
test("all pongs 2, half flush 2, full flush 4", () => {
  assert.equal(total(hand("2m 2m 2m 6s 6s 6s 9p 9p 9p 4p 4p 4p 1s 1s")), 2);
  assert.equal(total(hand("1s 2s 3s 4s 5s 6s 7s 7s 7s 9s 9s 9s N N")), 2);
  assert.equal(total(hand("1p 1p 1p 2p 3p 4p 5p 6p 7p 8p 8p 8p 9p 9p")), 4);
});
test("Ping Hu is 4 tai, Smelly Ping Hu is 1, and scoring eyes spoil it", () => {
  const chis = "2m 3m 4m 4p 5p 6p 3s 4s 5s 6s 7s 8s";
  assert.equal(total(hand(`${chis} 9p 9p`)), 4);
  assert.equal(total(hand(`${chis} 9p 9p`, "S", "E", [{ flower: 3 }])), 1);
  assert.equal(total(hand(`${chis} B B`)), "no-tai");
  assert.equal(total(hand(`${chis} S S`, "S")), "no-tai");
  assert.equal(total(hand(`${chis} N N`, "S")), 4);
});
test("chi needs one suit, honours cannot chi, bonus tiles cannot rescue a broken hand", () => {
  assert.equal(findShapes(hand("3m 4m 5p 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p").tiles).length, 0);
  assert.equal(findShapes(hand("E S W 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p").tiles).length, 0);
  assert.equal(total(hand("1m 2m 3m 4p 5p 6p 7s 8s 9s E E E 2m 5m", "E", "E", [{ animal: "cat" }])), "not-complete");
});
