import type { Bonus, Tile as TileCode } from "@/lib/mahjong";

const INK = { red: "#c8202f", green: "#0f7a4d", blue: "#1b4b91", };
const NUM = "一二三四伍六七八九";
const HONOUR: Record<string, [string, string]> = {
  E: ["東", INK.blue], S: ["南", INK.blue], W: ["西", INK.blue], N: ["北", INK.blue],
  Z: ["中", INK.red], F: ["發", INK.green],
};
const WINDS: Record<string, string> = { E: "East wind", S: "South wind", W: "West wind", N: "North wind", Z: "Red dragon", F: "Green dragon", B: "White dragon" };
const SUITS: Record<string, string> = { m: "characters", p: "dots", s: "bamboo" };

type Ink = keyof typeof INK;
const grid = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x) => [x, y] as const));
const ink = (colour: Ink, spots: readonly (readonly [number, number])[]) => spots.map(([x, y]) => ({ x, y, colour }));

// Layouts and colours follow the sets most Singaporeans grew up with.
const DOTS: Record<number, { r: number; spots: { x: number; y: number; colour: Ink }[] }> = {
  2: { r: 12, spots: [...ink("green", [[30, 24]]), ...ink("blue", [[30, 57]])] },
  3: { r: 10, spots: [...ink("green", [[16, 20]]), ...ink("red", [[30, 40]]), ...ink("blue", [[44, 60]])] },
  4: { r: 9.5, spots: [...ink("blue", [[17, 25], [43, 56]]), ...ink("green", [[43, 25], [17, 56]])] },
  5: { r: 9, spots: [...ink("blue", [[16, 20], [44, 60]]), ...ink("red", [[30, 40]]), ...ink("green", [[44, 20], [16, 60]])] },
  6: { r: 8.5, spots: [...ink("green", grid([19, 41], [18])), ...ink("red", grid([19, 41], [44, 64]))] },
  7: { r: 8, spots: [...ink("green", [[13, 13], [30, 20], [47, 27]]), ...ink("red", grid([20, 40], [46, 65]))] },
  8: { r: 7.8, spots: ink("blue", grid([20, 40], [14, 31.5, 49, 66.5])) },
  9: { r: 7.8, spots: [...ink("blue", grid([13, 30, 47], [18])), ...ink("red", grid([13, 30, 47], [40])), ...ink("green", grid([13, 30, 47], [62]))] },
};

type Stick = { x: number; y: number; colour: Ink; turn?: number };
const BAMBOO: Record<number, { length: number; sticks: Stick[] }> = {
  2: { length: 26, sticks: ink("green", grid([30], [24, 56])) },
  3: { length: 26, sticks: ink("green", [[30, 24], [16, 56], [44, 56]]) },
  4: { length: 26, sticks: ink("green", grid([17, 43], [24, 56])) },
  5: { length: 26, sticks: [...ink("green", grid([13, 47], [24, 56])), ...ink("red", [[30, 40]])] },
  6: { length: 26, sticks: ink("green", grid([13, 30, 47], [24, 56])) },
  7: { length: 19, sticks: [...ink("red", [[30, 15]]), ...ink("green", grid([13, 47], [40, 64])), ...ink("blue", grid([30], [40, 64]))] },
  8: {
    length: 25,
    sticks: [
      ...ink("green", grid([10, 50], [23, 58])),
      { x: 22, y: 23, colour: "green", turn: 31 }, { x: 38, y: 23, colour: "green", turn: -31 },
      { x: 22, y: 58, colour: "green", turn: -31 }, { x: 38, y: 58, colour: "green", turn: 31 },
    ],
  },
  9: { length: 19, sticks: [...ink("green", grid([13, 47], [16, 40, 64])), ...ink("red", grid([30], [16, 40, 64]))] },
};

function StickMark({ x, y, colour, turn = 0, length }: Stick & { length: number }) {
  const half = length / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} strokeLinecap="round">
      {[-1, 1].map((end) => (
        <g key={end}>
          <path d={`M0 ${end * 2.5}V${end * (half - 3.5)}`} stroke={INK[colour]} strokeWidth="7" />
          <path d={`M0 ${end * 4.5}V${end * (half - 4)}`} stroke="#fffdf5" strokeWidth="1.4" />
        </g>
      ))}
    </g>
  );
}

function Rings({ x, y, r, colour }: { x: number; y: number; r: number; colour: Ink }) {
  return (
    <g fill="none" stroke="#fffdf5" strokeWidth={r * 0.16}>
      <circle cx={x} cy={y} r={r} fill={INK[colour]} stroke="none" />
      <circle cx={x} cy={y} r={r * 0.68} />
      <circle cx={x} cy={y} r={r * 0.32} />
    </g>
  );
}

function OneDot() {
  return (
    <g fill="none">
      <circle cx="30" cy="40" r="22" stroke={INK.blue} strokeWidth="2.5" />
      <circle cx="30" cy="40" r="17" stroke={INK.green} strokeWidth="5" strokeDasharray="5 2" />
      <circle cx="30" cy="40" r="11" fill={INK.red} />
      <path d="M24 36h12M24 44h12M30 33v14" stroke="#fffdf5" strokeWidth="1.6" />
    </g>
  );
}

/** 1 bamboo, drawn like the bird on common Singapore sets. */
function Bird() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="1.8">
      <g stroke={INK.red}>
        <path d="M26 40 Q29 55 45 71 Q39 53 38 39Z" fill={INK.red} />
        <path d="M22 41 Q23 49 28 56 M42 38 Q42 44 46 49" strokeWidth="2.4" />
      </g>
      <path d="M22 40 Q20 24 28 17 Q37 13 39 22 Q42 31 39 38Z" fill="#e9eef2" stroke={INK.green} />
      <path d="M38 27 L51 20 Q48 31 39 36" fill="#fffdf5" stroke={INK.green} strokeWidth="2.4" />
      <path d="M28 31v4M31 31v5M34 30v5M37 30v4" stroke={INK.green} strokeWidth="1.5" />
      <path d="M25 19 Q17 22 20 32 L24 43 Q27 34 26 24Z" fill={INK.blue} stroke={INK.blue} />
      <path d="M28 15 L31 9 L50 8 L34 14Z" fill={INK.red} stroke={INK.red} strokeWidth="1" />
      <path d="M27 18 L22 20 L27 22Z" fill={INK.red} stroke={INK.red} strokeWidth="1" />
      <circle cx="32" cy="20" r="2.6" fill="#fffdf5" stroke={INK.blue} strokeWidth="1.6" />
      <path d="M13 43 L27 41" stroke={INK.green} strokeWidth="2.4" />
      <path d="M13 43 L6 39 L7 46Z" fill={INK.green} stroke={INK.green} />
      <path d="M27 41 L48 38" stroke={INK.blue} strokeWidth="2.4" />
      <path d="M48 38 L55 34 L55 41Z" fill={INK.blue} stroke={INK.blue} />
    </g>
  );
}

function Face({ code }: { code: TileCode }) {
  if (code === "B") return (
    <g fill="none">
      <rect x="13" y="14" width="34" height="52" rx="4" stroke={INK.blue} strokeWidth="4" />
      <rect x="19" y="20" width="22" height="40" rx="5" stroke={INK.green} strokeWidth="2" />
    </g>
  );
  if (HONOUR[code]) {
    const [char, fill] = HONOUR[code];
    return <text x="30" y="42" fontSize="40" fontWeight="700" fill={fill} textAnchor="middle" dominantBaseline="central">{char}</text>;
  }
  const n = Number(code[0]);
  if (code[1] === "m") return (
    <>
      <text x="30" y="25" fontSize="26" fontWeight="700" fill={INK.blue} textAnchor="middle" dominantBaseline="central">{NUM[n - 1]}</text>
      <text x="30" y="56" fontSize="30" fontWeight="700" fill={INK.red} textAnchor="middle" dominantBaseline="central">萬</text>
    </>
  );
  if (code === "1s") return <Bird />;
  if (code[1] === "s") return BAMBOO[n].sticks.map((stick, i) => <StickMark key={i} {...stick} length={BAMBOO[n].length} />);
  if (n === 1) return <OneDot />;
  return DOTS[n].spots.map((spot, i) => <Rings key={i} {...spot} r={DOTS[n].r} />);
}

export const tileName = (code: TileCode) => WINDS[code] ?? `${code[0]} of ${SUITS[code[1]]}`;

export function Tile({ code, className = "" }: { code: TileCode; className?: string }) {
  return (
    <svg viewBox="0 0 60 80" role="img" aria-label={tileName(code)} className={`tile ${className}`}>
      <Face code={code} />
    </svg>
  );
}

const ANIMAL = { cat: "🐱", rat: "🐭", rooster: "🐓", centipede: "🐛" };
const FLOWER = ["🌸", "🌷", "🌼", "🎋"];

export function BonusTile({ bonus, className = "" }: { bonus: Bonus; className?: string }) {
  const isAnimal = "animal" in bonus;
  const label = isAnimal ? bonus.animal : `Flower ${bonus.flower}`;
  return (
    <svg viewBox="0 0 60 80" role="img" aria-label={label} className={`tile ${className}`}>
      <text x="30" y={isAnimal ? 43 : 50} fontSize="34" textAnchor="middle" dominantBaseline="central">
        {isAnimal ? ANIMAL[bonus.animal] : FLOWER[bonus.flower - 1]}
      </text>
      {!isAnimal && <text x="30" y="18" fontSize="19" fontWeight="800" fill={INK.red} textAnchor="middle" dominantBaseline="central">{bonus.flower} {"春夏秋冬"[bonus.flower - 1]}</text>}
    </svg>
  );
}
