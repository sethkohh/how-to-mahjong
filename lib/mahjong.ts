// Tiles: "5m" characters, "5p" circles, "5s" bamboos, winds E S W N, dragons Z (Hong Zhong) F (Fa Cai) B (Bai Ban).
// Rules follow https://thesmartlocal.com/read/mahjong-rules-singapore/
export type Tile = string;
export type Wind = "E" | "S" | "W" | "N";
export type Animal = "cat" | "rat" | "rooster" | "centipede";
/** Flowers are numbered 1-4 and belong to East, South, West, North in that order. */
export type Bonus = { flower: 1 | 2 | 3 | 4 } | { animal: Animal };

export type Hand = {
  tiles: Tile[];
  seat: Wind;
  round: Wind;
  bonus?: Bonus[];
};

export type Meld = { kind: "pong" | "chi"; tiles: Tile[] };
export type Shape = { melds: Meld[]; pair: Tile[] };
export type Tai = { reason: string; value: number };

export type Verdict =
  | { canHu: true; shape: Shape; tai: Tai[]; total: number }
  | { canHu: false; why: "no-tai"; shape: Shape }
  | { canHu: false; why: "not-complete" };

export const WIND_NAME: Record<Wind, string> = { E: "Dong", S: "Nan", W: "Xi", N: "Bei" };
export const WINDS: Wind[] = ["E", "S", "W", "N"];
const DRAGON_NAME: Record<string, string> = { Z: "Hong Zhong", F: "Fa Cai", B: "Bai Ban" };

export const isSuited = (t: Tile) => t.length === 2;
const suitOf = (t: Tile) => (isSuited(t) ? t[1] : null);

function without(tiles: Tile[], remove: Tile[]): Tile[] | null {
  const left = [...tiles];
  for (const t of remove) {
    const i = left.indexOf(t);
    if (i < 0) return null;
    left.splice(i, 1);
  }
  return left;
}

/** Every way to split the tiles entirely into pongs and chis. */
function splitMelds(tiles: Tile[]): Meld[][] {
  if (tiles.length === 0) return [[]];
  const t = tiles[0];
  const options: Meld[] = [{ kind: "pong", tiles: [t, t, t] }];
  if (isSuited(t)) {
    const n = Number(t[0]);
    if (n <= 7) options.push({ kind: "chi", tiles: [t, `${n + 1}${t[1]}`, `${n + 2}${t[1]}`] });
  }
  return options.flatMap((meld) => {
    const rest = without(tiles, meld.tiles);
    return rest ? splitMelds(rest).map((melds) => [meld, ...melds]) : [];
  });
}

/** Every way to read 14 tiles as 4 sets + 1 pair. */
export function findShapes(tiles: Tile[]): Shape[] {
  if (tiles.length !== 14) return [];
  const sorted = [...tiles].sort();
  return [...new Set(sorted)].flatMap((t) => {
    const rest = without(sorted, [t, t]);
    return rest ? splitMelds(rest).map((melds) => ({ melds, pair: [t, t] })) : [];
  });
}

/** The beginner tai we teach. House rules differ, and the app says so. */
function countTai(shape: Shape, hand: Hand): Tai[] {
  const tai: Tai[] = [];
  for (const { kind, tiles } of shape.melds) {
    if (kind !== "pong") continue;
    const t = tiles[0];
    if (DRAGON_NAME[t]) tai.push({ reason: `${DRAGON_NAME[t]} pong`, value: 1 });
    if (t === hand.seat) tai.push({ reason: `Your seat wind (${WIND_NAME[hand.seat]})`, value: 1 });
    if (t === hand.round) tai.push({ reason: `Round wind (${WIND_NAME[hand.round]})`, value: 1 });
  }
  for (const b of hand.bonus ?? []) {
    if ("animal" in b) tai.push({ reason: `Animal: ${b.animal}`, value: 1 });
    else if (WINDS[b.flower - 1] === hand.seat) tai.push({ reason: `Your own flower (${b.flower})`, value: 1 });
  }
  if (shape.melds.every((m) => m.kind === "pong")) tai.push({ reason: "Pongpong Hu", value: 2 });

  // Ping Hu: all chi, and the pair must not be a dragon or a wind that scores for you.
  const eyes = shape.pair[0];
  const plainEyes = !DRAGON_NAME[eyes] && eyes !== hand.seat && eyes !== hand.round;
  if (plainEyes && shape.melds.every((m) => m.kind === "chi"))
    tai.push(hand.bonus?.length ? { reason: "Smelly Ping Hu", value: 1 } : { reason: "Ping Hu", value: 4 });

  const suits = new Set(hand.tiles.map(suitOf));
  const honours = suits.delete(null);
  if (suits.size === 1) tai.push(honours ? { reason: "Half Colour", value: 2 } : { reason: "Full Colour", value: 4 });
  return tai;
}

export function judge(hand: Hand): Verdict {
  const readings = findShapes(hand.tiles).map((shape) => {
    const tai = countTai(shape, hand);
    return { shape, tai, total: tai.reduce((sum, t) => sum + t.value, 0) };
  });
  if (readings.length === 0) return { canHu: false, why: "not-complete" };
  const best = readings.reduce((a, b) => (b.total > a.total ? b : a));
  return best.total > 0 ? { canHu: true, ...best } : { canHu: false, why: "no-tai", shape: best.shape };
}
