import type { Bonus, Hand, Tile, Wind } from "./mahjong.ts";

/** Tiles drawn in groups so beginners can see the sets. */
export type Groups = Tile[][];

/** With labels, each tile gets a caption underneath. */
type Teach = { kind: "teach"; title: string; say: string; groups?: Groups; labels?: string[]; bonus?: Bonus[] };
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

const oneToNine = (suit: "m" | "p" | "s"): Groups => [[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${n}${suit}`)];
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export const LESSONS: Lesson[] = [
  {
    id: "tiles", title: "Meet the tiles", blurb: "Know them all in one minute", tile: "1s",
    steps: [
      { kind: "teach", title: "Circles", say: "Count the circles. So easy, even your Ah Gong can.", groups: oneToNine("p"), labels: NUMBERS },
      { kind: "teach", title: "Bamboos", say: "Count the sticks. But number 1 is a bird. Don't ask me why.", groups: oneToNine("s"), labels: NUMBERS },
      { kind: "teach", title: "Characters", say: "Top is the number, bottom always says 萬. Can't read Chinese? Just memorise.", groups: oneToNine("m"), labels: NUMBERS },
      { kind: "choice", id: "t1", ask: "Which one is a different suit?", options: [{ tile: "3p" }, { tile: "7p" }, { tile: "4s" }, { tile: "8p" }], answer: 2, why: "That one is bamboos. The rest are circles." },
      { kind: "choice", id: "t2", ask: "So what is this bird?", groups: g("1s"), options: [{ text: "An animal tile" }, { text: "1 of bamboos" }, { text: "A flower tile" }], answer: 1, why: "The bird is 1 bamboo. It is not an animal tile!" },
      { kind: "teach", title: "Wind tiles", say: "East, South, West, North. Like a compass, but it costs you money.", groups: g("E S W N"), labels: ["East", "South", "West", "North"] },
      { kind: "teach", title: "Dragon tiles", say: "Remember these three names. They are worth points later.", groups: g("Z F B"), labels: ["Hong Zhong", "Fa Cai", "Bai Ban"] },
      { kind: "choice", id: "t3", ask: "Which one is Fa Cai?", options: [{ tile: "Z" }, { tile: "B" }, { tile: "F" }], answer: 2, why: "Green one. Fa cai, as in strike it rich!" },
    ],
  },
  {
    id: "sets", title: "Make a set", blurb: "Chi, pong and gang", tile: "5p",
    steps: [
      { kind: "teach", title: "Chi: three in a row", say: "Same suit, running numbers. You can only take it from the player before you.", groups: g("3s 4s 5s") },
      { kind: "teach", title: "Pong: three the same", say: "Same same same. Anybody throws it, you can shout PONG and grab.", groups: g("2m 2m 2m") },
      { kind: "teach", title: "Gang: four the same", say: "Like pong, plus one more. Everybody pays you on the spot!", groups: g("8p 8p 8p 8p") },
      { kind: "choice", id: "s1", ask: "Which tile finishes this chi?", groups: g("6s 7s"), options: [{ tile: "8p" }, { tile: "8s" }, { tile: "9s" }], answer: 1, why: "6, 7, 8 of bamboos. Same suit, in a row." },
      { kind: "choice", id: "s2", ask: "Is this a chi?", groups: g("1m 2p 3s"), options: [{ text: "Yes, 1-2-3" }, { text: "No" }], answer: 1, why: "The numbers run, but these are three different suits." },
      { kind: "choice", id: "s3", ask: "And this?", groups: g("Z F B"), options: [{ text: "Yes, it's a chi" }, { text: "No" }], answer: 1, why: "Dragons and winds cannot chi. You need three of the same one to pong." },
    ],
  },
  {
    id: "shape", title: "The winning hand", blurb: "4 sets + a pair of eyes", tile: "2m",
    steps: [
      { kind: "teach", title: "4 sets + 1 pair", say: "Fourteen tiles. The pair is called the eyes. No eyes, how to see?", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z Z | 2s 2s") },
      { kind: "choice", id: "h1", ask: "What's missing here?", groups: g("2m 3m 4m | 6p 6p 6p | 3s 4s 5s | F F F | 9p"), options: [{ text: "Another set" }, { text: "The eyes" }, { text: "Nothing" }], answer: 1, why: "Four sets are done. One more 9 of circles makes the eyes." },
      hu("h2", true, "4m 5m 6m 2p 2p 2p 6s 7s 8s F F F 8m 8m", "Four sets and a pair of 8 characters. Can!"),
      hu("h3", false, "3m 4m 5p 6p 6p 6p 3s 4s 5s F F F 9p 9p", "3 and 4 of characters with 5 of circles. Different suit, so it's not a chi."),
    ],
  },
  {
    id: "tai", title: "No tai, cannot hu", blurb: "Tai means points", tile: "Z",
    steps: [
      { kind: "teach", title: "You need at least 1 tai", say: "More tai, more money. Zero tai, you cannot win at all. Painful, I know." },
      { kind: "teach", title: "Pong any dragon: 1 tai", say: "Hong Zhong, Fa Cai or Bai Ban. Any one also can.", groups: g("Z Z Z | F F F | B B B") },
      { kind: "teach", title: "Pong your wind: 1 tai", say: "Player 1 is East, 2 is South, 3 is West, 4 is North. The round's shared wind gives 1 tai too. Other people's wind gives you nothing.", groups: g("E S W N"), labels: ["Player 1", "Player 2", "Player 3", "Player 4"] },
      hu("a1", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Beautiful hand. Zero tai. Cannot hu!"),
      hu("a2", true, "S S S 3p 4p 5p 6s 7s 8s 2m 2m 2m 9m 9m", "You are South, so ponging South is 1 tai.", "S"),
      hu("a3", false, "W W W 3m 4m 5m 4s 5s 6s 1p 2p 3p 8p 8p", "West is not your wind and not the round's wind. No tai.", "S"),
    ],
  },
  {
    id: "flowers", title: "Flowers and animals", blurb: "Bonus tiles, bonus tai", tile: "F",
    steps: [
      { kind: "teach", title: "Your own flower: 1 tai", say: "Draw a flower, show it, take another tile. It only counts if the number matches your player number.", bonus: [{ flower: 1 }, { flower: 2 }, { flower: 3 }, { flower: 4 }] },
      { kind: "teach", title: "Any animal: 1 tai", say: "Cat and rat together, or rooster and centipede? Everybody pays you!", bonus: [{ animal: "cat" }, { animal: "rat" }, { animal: "rooster" }, { animal: "centipede" }] },
      { kind: "choice", id: "f1", ask: "You are player 2. Which flower gives you tai?", options: [{ bonus: { flower: 1 } }, { bonus: { flower: 2 } }, { bonus: { flower: 4 } }], answer: 1, why: "Player 2, flower 2. Simple, right?" },
      hu("f2", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Flower 3 belongs to player 3. You are player 2, so still zero tai.", "S", [{ flower: 3 }]),
      hu("f3", true, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Same hand, but the cat saves you with 1 tai.", "S", [{ animal: "cat" }]),
    ],
  },
  {
    id: "big", title: "Big winning hands", blurb: "Now we talk money", tile: "9s",
    steps: [
      { kind: "teach", title: "Ping Hu: 4 tai", say: "Four chi and a pair. The eyes cannot be dragons or your wind. Got bonus tiles? Then it's a Smelly Ping Hu, only 1 tai.", groups: g("2m 3m 4m | 4p 5p 6p | 3s 4s 5s | 6s 7s 8s | 9p 9p") },
      { kind: "teach", title: "Pongpong Hu: 2 tai", say: "Four pongs and a pair. Any tiles.", groups: g("2m 2m 2m | 6s 6s 6s | 9p 9p 9p | 4p 4p 4p | 1s 1s") },
      { kind: "teach", title: "Half Colour: 2 tai", say: "One suit, plus winds or dragons.", groups: g("1s 2s 3s | 4s 5s 6s | 7s 7s 7s | 9s 9s 9s | N N") },
      { kind: "teach", title: "Full Colour: 4 tai", say: "Everything the same suit. Hide your smile.", groups: g("1p 1p 1p | 2p 3p 4p | 5p 6p 7p | 8p 8p 8p | 9p 9p") },
      { kind: "teach", title: "13 Wonders: 13 tai", say: "Every 1 and 9, every wind, every dragon, plus one pair. If you get this, call me immediately.", groups: g("1p 9p | 1s 9s | 1m 9m | Z F B | E S W N N") },
      { kind: "choice", id: "b1", ask: "What is this hand?", groups: g("1m 2m 3m | 3m 4m 5m | 6m 6m 6m | 7m 8m 9m | E E"), options: [{ text: "Full Colour" }, { text: "Half Colour" }, { text: "Pongpong Hu" }], answer: 1, why: "All characters plus East, so Half Colour." },
      { kind: "choice", id: "b2", ask: "And this one?", groups: g("1m 2m 3m | 4m 5m 6m | 3p 4p 5p | 7s 8s 9s | 2p 2p"), options: [{ text: "Ping Hu" }, { text: "Pongpong Hu" }, { text: "Full Colour" }], answer: 0, why: "Four chi and a plain pair. Ping Hu!" },
    ],
  },
  {
    id: "final", title: "Can hu or not?", blurb: "Final exam with Ah Ma", tile: "B",
    steps: [
      hu("x1", true, "1m 2m 3m 5p 5p 5p 7s 8s 9s Z Z Z 2s 2s", "Hong Zhong pong, 1 tai.", "N"),
      hu("x2", false, "1m 2m 3m 4p 5p 6p 7s 8s 9s Z Z Z 2m 5m", "Four sets, but 2 and 5 is no pair."),
      hu("x3", false, "N N N 2p 3p 4p 5s 6s 7s 1m 1m 1m 7p 7p", "North pong, but you are West and it's the East round. No tai.", "W", [{ flower: 1 }]),
      hu("x4", true, "2m 2m 2m 6s 6s 6s 9p 9p 9p 4p 4p 4p 1s 1s", "Pongpong Hu, 2 tai."),
      hu("x7", false, "2m 3m 4m 4p 5p 6p 3s 4s 5s 6s 7s 8s B B", "Looks like Ping Hu, but the eyes are Bai Ban. Zero tai!"),
      hu("x8", true, "1m 2m 3m 6m 7m 8m 2p 3p 4p 5s 6s 7s 9s 9s", "Four chi and a plain pair. Ping Hu, 4 tai!", "S"),
      hu("x6", true, "1p 1p 1p 2p 3p 4p 5p 6p 7p 8p 8p 8p 9p 9p", "Full Colour, 4 tai. Table flip!", "W"),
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
