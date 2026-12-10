import { LESSONS } from "./lessons.ts";

export type Cert = { part: string; short: string; title: string; reason: string };

/** One cert per part of the syllabus, in order. */
export const CERTS: Cert[] = [
  { part: "How to play", short: "PSLE", title: "PSLE in Mahjong", reason: "for learning that the bird is a bamboo. May now sit at the table, but please don't touch anything." },
  { part: "Can you hu?", short: "O Level", title: "O Level in Counting Tai", reason: "for finally knowing where to sit. Still cannot be trusted with Ah Ma's wallet." },
  { part: "Get paid", short: "Degree", title: "Degree in Taking Relatives' Money", reason: "with First Class Honours Tiles. Job prospects: Chinese New Year only." },
  { part: "Final exam", short: "PhD", title: "PhD in Mahjong", reason: "PhD stands for Pong, Hu, Dapao. May now tell everybody they are playing wrong." },
];

export const lessonsLeft = (cert: Cert, done: string[]) => LESSONS.filter((l) => l.part === cert.part && !done.includes(l.id)).length;

/** Certs must be earned in order, so the PhD needs every lesson. */
export function earnedCerts(done: string[]) {
  const stop = CERTS.findIndex((c) => lessonsLeft(c, done) > 0);
  return stop === -1 ? CERTS : CERTS.slice(0, stop);
}
