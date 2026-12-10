import type { Bonus, Tile as TileCode } from "@/lib/mahjong";

const INK = { red: "#c8202f", green: "#0f7a4d", blue: "#1b4b91", dark: "#23272f" };
const NUM = "一二三四五六七八九";
const HONOUR: Record<string, [string, string]> = {
  E: ["東", INK.dark], S: ["南", INK.dark], W: ["西", INK.dark], N: ["北", INK.dark],
  Z: ["中", INK.red], F: ["發", INK.green],
};
const WINDS: Record<string, string> = { E: "East wind", S: "South wind", W: "West wind", N: "North wind", Z: "Red dragon", F: "Green dragon", B: "White dragon" };
const SUITS: Record<string, string> = { m: "characters", p: "dots", s: "bamboo" };

const [L, M, R] = [17, 30, 43];
const SPOTS: Record<number, [number, number][]> = {
  1: [[M, 42]],
  2: [[M, 26], [M, 58]],
  3: [[L, 24], [M, 42], [R, 60]],
  4: [[L, 27], [R, 27], [L, 58], [R, 58]],
  5: [[L, 25], [R, 25], [M, 42], [L, 60], [R, 60]],
  6: [[L, 23], [R, 23], [L, 42], [R, 42], [L, 62], [R, 62]],
  7: [[16, 18], [M, 24], [44, 30], [20, 48], [40, 48], [20, 65], [40, 65]],
  8: [[20, 17], [40, 17], [20, 34], [40, 34], [20, 51], [40, 51], [20, 68], [40, 68]],
  9: [[L, 22], [M, 22], [R, 22], [L, 42], [M, 42], [R, 42], [L, 62], [M, 62], [R, 62]],
};

function Face({ code }: { code: TileCode }) {
  if (code === "B") return <rect x="14" y="16" width="32" height="48" rx="3" fill="none" stroke={INK.blue} strokeWidth="5" />;
  if (HONOUR[code]) {
    const [char, fill] = HONOUR[code];
    return <text x="30" y="42" fontSize="40" fontWeight="700" fill={fill} textAnchor="middle" dominantBaseline="central">{char}</text>;
  }
  const n = Number(code[0]);
  const spots = SPOTS[n];
  if (code[1] === "m") return (
    <>
      <text x="30" y="25" fontSize="26" fontWeight="700" fill={INK.blue} textAnchor="middle" dominantBaseline="central">{NUM[n - 1]}</text>
      <text x="30" y="56" fontSize="30" fontWeight="700" fill={INK.red} textAnchor="middle" dominantBaseline="central">萬</text>
    </>
  );
  if (code === "1s") return <text x="30" y="43" fontSize="38" textAnchor="middle" dominantBaseline="central">🦚</text>;
  if (code[1] === "s") {
    const h = n >= 7 ? 14 : n === 1 ? 40 : 17;
    return spots.map(([x, y], i) => (
      <g key={i} fill={(n === 5 && i === 2) || (n === 7 && i < 1) || (n === 9 && i % 3 === 1) ? INK.red : INK.green}>
        <rect x={x - 3.5} y={y - h / 2} width="7" height={h} rx="3" />
        <rect x={x - 4.5} y={y - 1.5} width="9" height="3" rx="1.5" />
      </g>
    ));
  }
  const r = n === 1 ? 18 : n === 2 ? 11 : n <= 5 ? 9.5 : n === 6 ? 8.5 : n === 9 ? 6.3 : 7.2;
  const colour = (i: number) => (n === 1 || (n === 5 && i === 2) || (n === 9 && i >= 3 && i < 6) ? INK.red : i % 2 ? INK.green : INK.blue);
  return spots.map(([x, y], i) => (
    <g key={i}>
      <circle cx={x} cy={y} r={r} fill={colour(i)} />
      <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#fffdf5" strokeWidth={r * 0.18} />
      <circle cx={x} cy={y} r={r * 0.22} fill="#fffdf5" />
    </g>
  ));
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
      {!isAnimal && <text x="30" y="19" fontSize="22" fontWeight="800" fill={INK.red} textAnchor="middle" dominantBaseline="central">{bonus.flower}</text>}
    </svg>
  );
}
