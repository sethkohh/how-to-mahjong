import type { Bonus, Hand, Tile, Wind } from "./mahjong.ts";

/** Tiles drawn in groups so beginners can see the sets. */
export type Groups = Tile[][];

type Teach = { kind: "teach"; title: string; say: string; groups?: Groups; bonus?: Bonus[] };
type Choice = {
  kind: "choice"; id: string; ask: string; groups?: Groups;
  /** A tile option is drawn as a tile; a bonus option as a flower or animal. */
  options: ({ text: string } | { tile: Tile } | { bonus: Bonus })[];
  answer: number; why: string;
};
type Hu = { kind: "hu"; id: string; hand: Hand; expect: boolean; why: string };
export type Question = Choice | Hu;
export type Step = Teach | Question;
export type Lesson = { id: string; title: string; blurb: string; tile: Tile; steps: Step[] };

const g = (s: string): Groups => s.split(" | ").map((x) => x.split(" "));
const hu = (id: string, expect: boolean, tiles: string, why: string, seat: Wind = "E", bonus: Bonus[] = []): Hu =>
  ({ kind: "hu", id, expect, why, hand: { tiles: tiles.split(" "), seat, round: "E", bonus } });

export const LESSONS: Lesson[] = [
  {
    id: "tiles", title: "Meet the tiles", blurb: "Three suits, plus the special ones", tile: "1s",
    steps: [
      { kind: "teach", title: "Three suits, 1 to 9", say: "Dots, bamboo, characters. Like cards, but louder.", groups: g("2p 5p 9p | 2s 5s 9s | 1m 5m 9m") },
      { kind: "choice", id: "t1", ask: "Which one is a different suit?", options: [{ tile: "3p" }, { tile: "7p" }, { tile: "4s" }, { tile: "8p" }], answer: 2, why: "That one is bamboo. The rest are dots." },
      { kind: "choice", id: "t2", ask: "So what is this bird?", groups: g("1s"), options: [{ text: "A bonus animal" }, { text: "1 of bamboo" }, { text: "A joker" }], answer: 1, why: "The bird is just 1 bamboo. It catches every beginner." },
      { kind: "teach", title: "Winds and dragons", say: "East, South, West, North. Then red, green, white dragon. No numbers, so no running order.", groups: g("E S W N | Z F B") },
    ],
  },
  {
    id: "sets", title: "Make a set", blurb: "Pong and chi", tile: "5p",
    steps: [
      { kind: "teach", title: "Pong: three the same", say: "Same same same. Any tile can.", groups: g("5p 5p 5p | Z Z Z") },
      { kind: "teach", title: "Chi: three in a row", say: "Must be the same suit! Winds and dragons cannot chi.", groups: g("3s 4s 5s | 7m 8m 9m") },
      { kind: "choice", id: "s1", ask: "Which tile finishes this set?", groups: g("6s 7s"), options: [{ tile: "8p" }, { tile: "8s" }, { tile: "9s" }], answer: 1, why: "6, 7, 8 of bamboo. Same suit, in a row." },
      { kind: "choice", id: "s2", ask: "Is this a set?", groups: g("1m 2p 3s"), options: [{ text: "Yes, 1-2-3" }, { text: "No" }], answer: 1, why: "The numbers run, but these are three different suits." },
      { kind: "choice", id: "s3", ask: "And this?", groups: g("E S W"), options: [{ text: "Yes, it's a chi" }, { text: "No" }], answer: 1, why: "Winds can only pong. You need three of the same wind." },
    ],
  },
  {
    id: "shape", title: "The winning shape", blurb: "4 sets + 1 pair", tile: "2m",
    steps: [
      { kind: "teach", title: "4 sets + 1 pair", say: "Fourteen tiles. The pair is called the eyes. No eyes, how to see?", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z Z | 2s 2s") },
      { kind: "choice", id: "h1", ask: "What's missing here?", groups: g("2m 3m 4m | 6p 6p 6p | 3s 4s 5s | F F F | 9p"), options: [{ text: "Another set" }, { text: "The pair" }, { text: "Nothing" }], answer: 1, why: "Four sets are done. One more 9 dots makes the pair." },
      hu("h2", true, "4m 5m 6m 2p 2p 2p 6s 7s 8s F F F 8m 8m", "Four sets and a pair of 8 characters. Can!"),
      hu("h3", false, "3m 4m 5p 6p 6p 6p 3s 4s 5s F F F 9p 9p", "3 and 4 characters with 5 dots. Wrong suit, so it's not a chi."),
    ],
  },
  {
    id: "tai", title: "No tai, cannot hu", blurb: "The rule everyone forgets", tile: "Z",
    steps: [
      { kind: "teach", title: "You need at least 1 tai", say: "Tai means points. A complete hand with zero tai still cannot win. Painful, I know." },
      { kind: "teach", title: "Easiest tai: pong a dragon", say: "Any dragon, 1 tai.", groups: g("Z Z Z | F F F | B B B") },
      { kind: "teach", title: "Or pong your wind", say: "Your seat's wind gives 1 tai. So does the round's wind. Other people's wind gives you nothing.", groups: g("S S S") },
      hu("a1", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Beautiful hand. Zero tai. Cannot hu!"),
      hu("a2", true, "S S S 3p 4p 5p 6s 7s 8s 2m 2m 2m 9m 9m", "You sit South, so a South pong is 1 tai.", "S"),
      hu("a3", false, "W W W 3m 4m 5m 4s 5s 6s 1p 2p 3p 8p 8p", "West is not your seat and not the round. No tai.", "S"),
    ],
  },
  {
    id: "flowers", title: "Flowers and animals", blurb: "Free tai, if you're lucky", tile: "F",
    steps: [
      { kind: "teach", title: "Flowers sit outside your hand", say: "Set them aside and draw another tile. East owns 1, South 2, West 3, North 4. Only your own number gives tai.", bonus: [{ flower: 1 }, { flower: 2 }, { flower: 3 }, { flower: 4 }] },
      { kind: "teach", title: "Animals help anybody", say: "Every animal is 1 tai, no matter where you sit.", bonus: [{ animal: "cat" }, { animal: "rat" }, { animal: "rooster" }, { animal: "centipede" }] },
      { kind: "choice", id: "f1", ask: "You sit South. Which flower gives you tai?", options: [{ bonus: { flower: 1 } }, { bonus: { flower: 2 } }, { bonus: { flower: 4 } }], answer: 1, why: "East 1, South 2. Flower 2 is yours." },
      hu("f2", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Flower 3 belongs to West. You sit South, so still zero tai.", "S", [{ flower: 3 }]),
      hu("f3", true, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Same hand, but the cat saves you with 1 tai.", "S", [{ animal: "cat" }]),
    ],
  },
  {
    id: "big", title: "Big hands", blurb: "How to win more", tile: "9s",
    steps: [
      { kind: "teach", title: "All pongs: 2 tai", say: "Four pongs and a pair. No chi at all.", groups: g("2m 2m 2m | 6s 6s 6s | 9p 9p 9p | 4p 4p 4p | 1s 1s") },
      { kind: "teach", title: "Half flush: 2 tai", say: "One suit, plus winds or dragons.", groups: g("1s 2s 3s | 4s 5s 6s | 7s 7s 7s | 9s 9s 9s | N N") },
      { kind: "teach", title: "Full flush: 4 tai", say: "Everything one suit. Hide your face when you collect this.", groups: g("1p 1p 1p | 2p 3p 4p | 5p 6p 7p | 8p 8p 8p | 9p 9p") },
      { kind: "choice", id: "b1", ask: "What is this hand?", groups: g("1m 2m 3m | 3m 4m 5m | 6m 6m 6m | 7m 8m 9m | E E"), options: [{ text: "Full flush" }, { text: "Half flush" }, { text: "All pongs" }], answer: 1, why: "All characters plus the East pair, so half flush." },
    ],
  },
  {
    id: "final", title: "Can hu or not?", blurb: "Final exam with Ah Ma", tile: "B",
    steps: [
      hu("x1", true, "1m 2m 3m 5p 5p 5p 7s 8s 9s Z Z Z 2s 2s", "Red dragon pong, 1 tai.", "N"),
      hu("x2", false, "1m 2m 3m 4p 5p 6p 7s 8s 9s Z Z Z 2m 5m", "Four sets, but 2 and 5 is no pair."),
      hu("x3", false, "N N N 2p 3p 4p 5s 6s 7s 1m 1m 1m 7p 7p", "North pong, but you sit West in the East round. No tai.", "W", [{ flower: 1 }]),
      hu("x4", true, "2m 2m 2m 6s 6s 6s 9p 9p 9p 4p 4p 4p 1s 1s", "All pongs, 2 tai."),
      hu("x5", false, "1s 2s 3s 4s 5s 6s 7p 8p 9p E E E 3s 4s", "No pair. Looks nice, means nothing."),
      hu("x6", true, "1p 1p 1p 2p 3p 4p 5p 6p 7p 8p 8p 8p 9p 9p", "Full flush, 4 tai. Table flip!", "W"),
    ],
  },
];

export const ROASTS = [
  "Aiyo, like that also want to hu?",
  "Like that you play with Ah Gong also lose.",
  "Wah, your eyes put where?",
  "Never mind. Next CNY you serve the drinks.",
  "I raise you for what?",
];
export const PRAISES = ["Steady lah!", "Wah, not bad!", "Can sit at my table already.", "Who teach you? Me!", "Huat ah!"];
