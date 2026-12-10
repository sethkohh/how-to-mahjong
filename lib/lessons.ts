import type { Bonus, Hand, Tile, Wind } from "./mahjong.ts";

/** Tiles drawn in groups so beginners can see the sets. */
export type Groups = Tile[][];

/** One player at the table. No tiles means a face-down "?"; an empty list shows just the name. */
export type Seat = { who: string; note?: string; tiles?: Tile[]; you?: boolean };
/** Seen from above: you (bottom), right, top, left. Play moves in this order. */
export type Table = [Seat, Seat, Seat, Seat];

/** With labels, each tile gets a caption underneath. */
type Teach = { kind: "teach"; title: string; say: string; groups?: Groups; labels?: string[]; bonus?: Bonus[]; seats?: "wind" | "flower"; table?: Table };
type Choice = {
  kind: "choice"; id: string; ask: string; groups?: Groups; table?: Table; reveal?: Table;
  /** A tile option is drawn as a tile; a bonus option as a flower or animal. */
  options: ({ text: string } | { tile: Tile } | { bonus: Bonus })[];
  answer: number; why: string;
};
type Hu = { kind: "hu"; id: string; hand: Hand; expect: boolean; why: string };
export type Question = Choice | Hu;
export type Step = Teach | Question;
export type Lesson = { id: string; part: string; title: string; blurb: string; tile: Tile; steps: Step[] };

const g = (s: string): Groups => s.split(" | ").map((x) => x.split(" "));
const hu = (id: string, expect: boolean, tiles: string, why: string, seat: Wind = "E", bonus: Bonus[] = []): Hu =>
  ({ kind: "hu", id, expect, why, hand: { tiles: tiles.split(" "), seat, round: "E", bonus } });

const oneToNine = (suit: "m" | "p" | "s"): Groups => [[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${n}${suit}`)];
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const YES_NO = [{ text: "Yes" }, { text: "No" }];
const FULL_HAND = g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z Z | 2s 2s");
const [PLAY, HU, PAID] = ["How to play", "Can you hu?", "Get paid"];

// The plan behind this order is in SYLLABUS.md.
export const LESSONS: Lesson[] = [
  {
    id: "goal", part: PLAY, title: "What are we doing?", blurb: "The goal of the game", tile: "Z",
    steps: [
      { kind: "teach", title: "4 players, 13 tiles each", say: "Everybody hides their own tiles. No peeking, Ah Ma is watching.", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z Z | 2s") },
      { kind: "teach", title: "Take one, throw one", say: "On your turn, take a tile. Keep what helps you, throw what doesn't." },
      { kind: "teach", title: "Finish first, you win", say: "When one more tile completes your hand, shout HU! Then collect money.", groups: FULL_HAND },
      { kind: "choice", id: "g1", ask: "What do you do on your turn?", options: [{ text: "Take two tiles" }, { text: "Take one, throw one" }, { text: "Swap with a friend" }], answer: 1, why: "Take one, throw one. You always go back to 13." },
      { kind: "choice", id: "g2", ask: "How many tiles in a winning hand?", options: [{ text: "13" }, { text: "14" }, { text: "16" }], answer: 1, why: "Your 13, plus the one that completes it." },
    ],
  },
  {
    id: "tiles", part: PLAY, title: "Meet the tiles", blurb: "Know them all in one minute", tile: "1s",
    steps: [
      { kind: "teach", title: "Circles", say: "Count the circles. So easy, even your Ah Gong can.", groups: oneToNine("p"), labels: NUMBERS },
      { kind: "teach", title: "Bamboos", say: "Count the sticks. But number 1 is a bird. Don't ask me why.", groups: oneToNine("s"), labels: NUMBERS },
      { kind: "teach", title: "Characters", say: "Top is the number, bottom always says 萬. Can't read Chinese? Just memorise.", groups: oneToNine("m"), labels: NUMBERS },
      { kind: "choice", id: "t1", ask: "Which one is a different suit?", options: [{ tile: "3p" }, { tile: "7p" }, { tile: "4s" }, { tile: "8p" }], answer: 2, why: "That one is bamboos. The rest are circles." },
      { kind: "choice", id: "t2", ask: "So what is this bird?", groups: g("1s"), options: [{ text: "An animal tile" }, { text: "1 of bamboos" }, { text: "A flower tile" }], answer: 1, why: "The bird is 1 bamboo. It is not an animal tile!" },
      { kind: "teach", title: "Wind tiles", say: "Dong, nan, xi, bei. East, south, west, north. Remember the order!", groups: g("E S W N"), labels: ["Dong", "Nan", "Xi", "Bei"] },
      { kind: "teach", title: "Dragon tiles", say: "Remember these three names. They are worth points later.", groups: g("Z F B"), labels: ["Hong Zhong", "Fa Cai", "Bai Ban"] },
      { kind: "choice", id: "t3", ask: "Which one is Fa Cai?", options: [{ tile: "Z" }, { tile: "B" }, { tile: "F" }], answer: 2, why: "Green one. Fa cai, as in strike it rich!" },
    ],
  },
  {
    id: "sets", part: PLAY, title: "Make a set", blurb: "Chi, pong and gang", tile: "5p",
    steps: [
      { kind: "teach", title: "Chi: three in a row", say: "Same suit, running numbers.", groups: g("3s 4s 5s") },
      { kind: "teach", title: "Pong: three the same", say: "Same same same. Any tile also can.", groups: g("2m 2m 2m") },
      { kind: "teach", title: "Gang: four the same", say: "Like pong, plus one more. Still counts as one set.", groups: g("8p 8p 8p 8p") },
      { kind: "choice", id: "s1", ask: "Which tile finishes this chi?", groups: g("6s 7s"), options: [{ tile: "8p" }, { tile: "8s" }, { tile: "9s" }], answer: 1, why: "6, 7, 8 of bamboos. Same suit, in a row." },
      { kind: "choice", id: "s2", ask: "Is this a chi?", groups: g("1m 2p 3s"), options: YES_NO, answer: 1, why: "The numbers run, but these are three different suits." },
      { kind: "choice", id: "s3", ask: "And this?", groups: g("Z F B"), options: YES_NO, answer: 1, why: "Dragons and winds cannot chi. You need three of the same one to pong." },
    ],
  },
  {
    id: "shape", part: PLAY, title: "The winning hand", blurb: "4 sets + a pair of eyes", tile: "2m",
    steps: [
      { kind: "teach", title: "4 sets + 1 pair", say: "Four sets, any mix of chi and pong. The pair is called the eyes. No eyes, how to see?", groups: FULL_HAND },
      { kind: "teach", title: "Let's build one", say: "First set done. A chi! Three more sets and the eyes to go.", groups: g("1m 2m 3m") },
      { kind: "choice", id: "w1", ask: "Which tile finishes set 2?", groups: g("1m 2m 3m | 5p 5p"), options: [{ tile: "6p" }, { tile: "5s" }, { tile: "5p" }], answer: 2, why: "Three 5 circles make a pong. Two sets done!" },
      { kind: "choice", id: "w2", ask: "Now set 3?", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s"), options: [{ tile: "9s" }, { tile: "8s" }, { tile: "9m" }], answer: 0, why: "7, 8, 9 of bamboos. Three sets done!" },
      { kind: "choice", id: "w3", ask: "Now set 4?", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z"), options: [{ tile: "F" }, { tile: "Z" }, { tile: "1m" }], answer: 1, why: "Hong Zhong pong. Four sets done!" },
      { kind: "choice", id: "w4", ask: "Last one. Make the eyes!", groups: g("1m 2m 3m | 5p 5p 5p | 7s 8s 9s | Z Z Z | 2s"), options: [{ tile: "3s" }, { tile: "2m" }, { tile: "2s" }], answer: 2, why: "Two of the same. You just built a winning hand!" },
      { kind: "choice", id: "w5", ask: "Is this hand complete?", groups: g("3m 4m 5p | 6p 6p 6p | 3s 4s 5s | F F F | 9p 9p"), options: YES_NO, answer: 1, why: "Look at the first three. 5 of circles is the wrong suit." },
      { kind: "choice", id: "w6", ask: "How about this one?", groups: g("4m 5m 6m | 2p 2p 2p | 6s 7s 8s | F F F | 8m 8m"), options: YES_NO, answer: 0, why: "Four sets and the eyes. Complete!" },
      { kind: "choice", id: "w7", ask: "And this one?", groups: g("2m 3m 4m | 7p 7p 7p | 1s 2s 3s | B B B | 5m 8m"), options: YES_NO, answer: 1, why: "Four good sets, but 5 and 8 don't match. No eyes!" },
    ],
  },
  {
    id: "take", part: PLAY, title: "Take from others", blurb: "Who you can grab tiles from", tile: "8p",
    steps: [
      { kind: "teach", title: "Somebody throws your tile?", say: "If it finishes a set, you can take it. Then throw one of yours." },
      { kind: "teach", title: "Pong or gang: from anybody", say: "Shout PONG! Loud loud. Doesn't matter who threw it.", groups: g("F F F") },
      { kind: "teach", title: "Chi: only from your left", say: "Only the player just before you. The rest, you just look and cry.",
        table: [{ who: "You", you: true, tiles: ["3s", "4s"] }, { who: "Cannot", tiles: [] }, { who: "Cannot", tiles: [] }, { who: "Can chi!", tiles: ["5s"] }] },
      { kind: "choice", id: "k1", ask: "The player opposite throws this. Can you chi?", table: [{ who: "You", you: true, tiles: ["3s", "4s"] }, { who: "After you", tiles: [] }, { who: "Opposite", tiles: ["5s"] }, { who: "Before you", tiles: [] }], options: YES_NO, answer: 1, why: "Chi only from the player before you, on your left." },
      { kind: "choice", id: "k2", ask: "The player opposite throws this. Can you pong?", table: [{ who: "You", you: true, tiles: ["F", "F"] }, { who: "After you", tiles: [] }, { who: "Opposite", tiles: ["F"] }, { who: "Before you", tiles: [] }], options: YES_NO, answer: 0, why: "Pong from anybody. Shout!" },
    ],
  },
  {
    id: "seat", part: HU, title: "Where you sit", blurb: "Your seat, your wind, your number", tile: "E",
    steps: [
      { kind: "teach", title: "Your seat gives you a wind", say: "Dealer is Dong. Going right: Nan, then Xi, then Bei.", seats: "wind" },
      { kind: "teach", title: "And a flower number", say: "Same order. Dong 1, Nan 2, Xi 3, Bei 4. You'll need this soon.", seats: "flower" },
      { kind: "choice", id: "p1", ask: "What's your wind?",
        table: [{ who: "You", you: true }, { who: "Dealer's left" }, { who: "Dealer", note: "Dong", tiles: ["E"] }, { who: "Dealer's right" }],
        reveal: [{ who: "You", you: true, note: "Xi", tiles: ["W"] }, { who: "Dealer's left", note: "Bei", tiles: ["N"] }, { who: "Dealer", note: "Dong", tiles: ["E"] }, { who: "Dealer's right", note: "Nan", tiles: ["S"] }], options: [{ tile: "S" }, { tile: "W" }, { tile: "N" }], answer: 1, why: "Dealer is Dong, so opposite is Xi." },
      { kind: "teach", title: "Seats keep changing", say: "Dealer didn't win? Next player becomes dealer, and everybody's wind and number move. Always check!" },
      { kind: "teach", title: "The round has a wind too", say: "Everybody shares this one. The first round is Dong.", groups: g("E"), labels: ["Dong"] },
      { kind: "choice", id: "p2", ask: "The dealer didn't win. What are you now?",
        table: [{ who: "You", you: true, note: "Nan", tiles: ["S"] }, { who: "Xi", tiles: ["W"] }, { who: "Bei", tiles: ["N"] }, { who: "Dealer", note: "Dong", tiles: ["E"] }],
        reveal: [{ who: "You, dealer!", you: true, note: "Dong", tiles: ["E"] }, { who: "Nan", tiles: ["S"] }, { who: "Xi", tiles: ["W"] }, { who: "Old dealer", note: "Bei", tiles: ["N"] }], options: [{ tile: "E" }, { tile: "S" }, { tile: "W" }], answer: 0, why: "Next player becomes dealer, and the dealer is always Dong." },
    ],
  },
  {
    id: "tai", part: HU, title: "No tai, cannot hu", blurb: "Tai means points", tile: "Z",
    steps: [
      { kind: "teach", title: "You need at least 1 tai", say: "More tai, more money. Zero tai, you cannot win at all. Painful, I know." },
      { kind: "teach", title: "Pong any dragon: 1 tai", say: "Hong Zhong, Fa Cai or Bai Ban. Any seat, any time.", groups: g("Z Z Z | F F F | B B B") },
      { kind: "teach", title: "Pong a wind: it depends", say: "Say you are Nan and the round is Dong. Your wind counts, the round's wind counts. The rest are still a set, but score nothing.", groups: g("S E W N"), labels: ["1 tai", "1 tai", "0 tai", "0 tai"] },
      { kind: "choice", id: "q1", ask: "You are Xi, the round is Dong. How many tai?", groups: g("N N N"), options: [{ text: "0" }, { text: "1" }, { text: "2" }], answer: 0, why: "Bei is not your wind and not the round's. It's a set, but no tai." },
      { kind: "choice", id: "q2", ask: "You are Dong, the round is Dong. How many tai?", groups: g("E E E"), options: [{ text: "0" }, { text: "1" }, { text: "2" }], answer: 2, why: "1 for your wind, 1 for the round. Double!" },
      hu("a1", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Beautiful hand. Zero tai. Cannot hu!"),
      hu("a2", true, "S S S 3p 4p 5p 6s 7s 8s 2m 2m 2m 9m 9m", "You are Nan, so ponging Nan is 1 tai.", "S"),
      hu("a3", false, "W W W 3m 4m 5m 4s 5s 6s 1p 2p 3p 8p 8p", "Xi is not your wind and not the round's. No tai.", "S"),
    ],
  },
  {
    id: "flowers", part: HU, title: "Flowers and animals", blurb: "Bonus tiles, bonus tai", tile: "F",
    steps: [
      { kind: "teach", title: "Bonus tiles sit outside", say: "Draw a flower or animal? Show it, put it aside, take another tile. It's not one of your 14." },
      { kind: "teach", title: "Your own flower: 1 tai", say: "The number must match your seat. Anybody else's flower gives you nothing.", seats: "flower" },
      { kind: "teach", title: "Any animal: 1 tai", say: "Cat, rat, rooster, centipede. Doesn't matter where you sit.", bonus: [{ animal: "cat" }, { animal: "rat" }, { animal: "rooster" }, { animal: "centipede" }] },
      { kind: "choice", id: "f4", ask: "Which flower gives you tai?",
        table: [{ who: "You", you: true, note: "Bei", tiles: ["N"] }, { who: "Dealer", note: "Dong", tiles: ["E"] }, { who: "Nan", tiles: ["S"] }, { who: "Xi", tiles: ["W"] }], options: [{ bonus: { flower: 1 } }, { bonus: { flower: 2 } }, { bonus: { flower: 4 } }], answer: 2, why: "Dong 1, Nan 2, Xi 3, Bei 4. Flower 4 is yours." },
      hu("f2", false, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Flower 3 belongs to Xi. You are Nan, so still zero tai.", "S", [{ flower: 3 }]),
      hu("f3", true, "2m 3m 4m 6p 6p 6p 3s 4s 5s 7s 8s 9s 9p 9p", "Same hand, but the cat saves you with 1 tai.", "S", [{ animal: "cat" }]),
    ],
  },
  {
    id: "money", part: PAID, title: "Show me the money", blurb: "When you get paid", tile: "1p",
    steps: [
      { kind: "teach", title: "More tai, more money", say: "Win with 1 tai, you buy kopi. Win with 5 tai, you buy everybody supper." },
      { kind: "teach", title: "Paid on the spot", say: "Gang, both your own flowers, cat with rat, rooster with centipede. No need to hu, just collect!", bonus: [{ animal: "cat" }, { animal: "rat" }, { animal: "rooster" }, { animal: "centipede" }] },
      { kind: "teach", title: "Who pays when you hu?", say: "House rules. Some places, only the one who threw your winning tile pays. Other places, everybody pays. Ask first!" },
      { kind: "choice", id: "m1", ask: "You pong Dong. Paid on the spot?", groups: g("E E E"), options: YES_NO, answer: 1, why: "Pong can add tai, but you only collect when you hu." },
      { kind: "choice", id: "m2", ask: "Which one pays on the spot?", options: [{ text: "A chi" }, { text: "A pong" }, { text: "A gang" }], answer: 2, why: "Gang pays straight away. Ka-ching!" },
    ],
  },
  {
    id: "big", part: PAID, title: "Big winning hands", blurb: "Now we talk money", tile: "9s",
    steps: [
      { kind: "teach", title: "Ping Hu: 4 tai", say: "Four chi and a pair. The eyes cannot be dragons or a wind that scores for you. Got bonus tiles? Then it's a Smelly Ping Hu, only 1 tai.", groups: g("2m 3m 4m | 4p 5p 6p | 3s 4s 5s | 6s 7s 8s | 9p 9p") },
      { kind: "teach", title: "Pongpong Hu: 2 tai", say: "Four pongs and a pair. Any tiles.", groups: g("2m 2m 2m | 6s 6s 6s | 9p 9p 9p | 4p 4p 4p | 1s 1s") },
      { kind: "teach", title: "Half Colour: 2 tai", say: "One suit, plus winds or dragons.", groups: g("1s 2s 3s | 4s 5s 6s | 7s 7s 7s | 9s 9s 9s | N N") },
      { kind: "teach", title: "Full Colour: 4 tai", say: "Everything the same suit. Hide your smile.", groups: g("1p 1p 1p | 2p 3p 4p | 5p 6p 7p | 8p 8p 8p | 9p 9p") },
      { kind: "teach", title: "13 Wonders: 13 tai", say: "Every 1 and 9, every wind, every dragon, plus one pair. If you get this, call me immediately.", groups: g("1p 9p | 1s 9s | 1m 9m | Z F B | E S W N N") },
      { kind: "choice", id: "b1", ask: "What is this hand?", groups: g("1m 2m 3m | 3m 4m 5m | 6m 6m 6m | 7m 8m 9m | E E"), options: [{ text: "Full Colour" }, { text: "Half Colour" }, { text: "Pongpong Hu" }], answer: 1, why: "All characters plus Dong, so Half Colour." },
      { kind: "choice", id: "b2", ask: "And this one?", groups: g("1m 2m 3m | 4m 5m 6m | 3p 4p 5p | 7s 8s 9s | 2p 2p"), options: [{ text: "Ping Hu" }, { text: "Pongpong Hu" }, { text: "Full Colour" }], answer: 0, why: "Four chi and a plain pair. Ping Hu!" },
    ],
  },
  {
    id: "final", part: "Final exam", title: "Can hu or not?", blurb: "Show Ah Ma what you learned", tile: "B",
    steps: [
      { kind: "teach", title: "Check two things", say: "One: 4 sets and the eyes? Two: at least 1 tai? Both yes, then shout HU!" },
      hu("x1", true, "1m 2m 3m 5p 5p 5p 7s 8s 9s Z Z Z 2s 2s", "Hong Zhong pong, 1 tai.", "N"),
      hu("x2", false, "1m 2m 3m 4p 5p 6p 7s 8s 9s Z Z Z 2m 5m", "Four sets, but 2 and 5 is no pair."),
      hu("x3", false, "N N N 2p 3p 4p 5s 6s 7s 1m 1m 1m 7p 7p", "Bei pong, but you are Xi and the round is Dong. Flower 1 isn't yours either. No tai.", "W", [{ flower: 1 }]),
      hu("x4", true, "2m 2m 2m 6s 6s 6s 9p 9p 9p 4p 4p 4p 1s 1s", "Pongpong Hu, 2 tai."),
      hu("x7", false, "2m 3m 4m 4p 5p 6p 3s 4s 5s 6s 7s 8s B B", "Looks like Ping Hu, but the eyes are Bai Ban. Zero tai!"),
      hu("x8", true, "1m 2m 3m 6m 7m 8m 2p 3p 4p 5s 6s 7s 9s 9s", "Four chi and a plain pair. Ping Hu, 4 tai!", "S"),
      hu("x6", true, "1p 1p 1p 2p 3p 4p 5p 6p 7p 8p 8p 8p 9p 9p", "Full Colour, 4 tai. Table flip!", "W"),
    ],
  },
];

export const ROASTS = [
  "Aiyo, like that also can wrong?",
  "Like that you play with Ah Gong also lose.",
  "Wah, your eyes put where?",
  "Never mind. Next CNY you serve the drinks.",
  "I raise you for what?",
];
export const PRAISES = ["Steady lah!", "Wah, not bad!", "Can sit at my table already.", "Who teach you? Me!", "Huat ah!"];
