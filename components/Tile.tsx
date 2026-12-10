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

/** 1 bamboo, drawn like the bird on common Singapore sets. */
function Bird() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="1.8">
      <path d="M9 11l3-2v17" stroke={INK.blue} strokeWidth="3" />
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
  if (code === "1s") return <Bird />;
  if (code[1] === "s") {
    const h = n >= 7 ? 14 : 17;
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
