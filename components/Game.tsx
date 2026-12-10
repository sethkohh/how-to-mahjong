"use client";
import { useEffect, useState } from "react";
import { judge, WIND_NAME, WINDS, type Hand, type Tile as TileCode } from "@/lib/mahjong";
import { LESSONS, PRAISES, ROASTS, type Groups, type Lesson, type Question, type Table } from "@/lib/lessons";
import { CERTS, earnedCerts, lessonsLeft, type Cert } from "@/lib/certs";
import { Certificate } from "./Certificate";
import { Leaderboard } from "./Leaderboard";
import { BonusTile, Tile } from "./Tile";
import { useRoom, type Score } from "./useRoom";

const percent = (s: Score) => Math.round((100 * s.correct) / s.answers);
const anyOf = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

function AhMa({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-3">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gold text-4xl" aria-hidden>👵🏻</span>
      <p className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-lg leading-snug text-ink">
        <span className="sr-only">Ah Ma says: </span>{children}
      </p>
    </div>
  );
}

function TileGroups({ groups }: { groups: Groups }) {
  const size = groups.flat().length === 1 ? "w-32" : "w-12";
  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-3">
      {groups.map((group, i) => (
        <div key={i} className="flex gap-1">{group.map((t, j) => <Tile key={j} code={t} className={size} />)}</div>
      ))}
    </div>
  );
}

function LabelledTiles({ tiles, labels }: { tiles: TileCode[]; labels: string[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-2 gap-y-3">
      {tiles.map((t, i) => (
        <div key={t} className="w-15 text-center">
          <Tile code={t} className="w-full" />
          <span className="block text-lg leading-tight font-bold">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** Seats go bottom, right, top, left. */
function AroundTable({ seats: [bottom, right, top, left] }: { seats: React.ReactNode[] }) {
  return (
    <div className="grid grid-cols-3 items-center gap-2">
      <span />{top}<span />
      {left}<div className="grid aspect-square place-items-center rounded-2xl bg-black/25 text-white/85">Table</div>{right}
      <span />{bottom}<span />
    </div>
  );
}

function TableView({ table }: { table: Table }) {
  return (
    <AroundTable seats={table.map((s, seat) => (
      <div key={seat} className={`w-full text-center leading-tight ${s.you ? "text-gold" : ""}`}>
        <div className="flex justify-center gap-1">
          {s.tiles ? s.tiles.map((t, i) => <Tile key={i} code={t} className="w-12" />) : <span className="tile grid! w-12 place-items-center text-3xl font-extrabold text-ink" aria-label="Unknown wind">?</span>}
        </div>
        <b className="block text-xl">{s.who}</b>
        {s.note && <span className="text-lg">{s.note}</span>}
      </div>
    ))} />
  );
}

const SEATS = { E: "Dealer", S: "Dealer's right", W: "Opposite", N: "Dealer's left" };

function SeatMap({ show }: { show: "wind" | "flower" }) {
  const seat = (i: 0 | 1 | 2 | 3) => (
    <div className="w-full text-center leading-tight">
      {show === "wind" ? <Tile code={WINDS[i]} className="mx-auto w-12" /> : <BonusTile bonus={{ flower: (i + 1) as 1 | 2 | 3 | 4 }} className="mx-auto w-12" />}
      <b className="block text-xl">{WIND_NAME[WINDS[i]]}{show === "flower" && ` = ${i + 1}`}</b>
      <span className="text-white/85">{SEATS[WINDS[i]]}</span>
    </div>
  );
  return <AroundTable seats={[seat(0), seat(1), seat(2), seat(3)]} />;
}

function HandView({ hand }: { hand: Hand }) {
  return (
    <div className="space-y-4">
      <p className="text-center text-lg">You are <b>{WIND_NAME[hand.seat]}</b> (number {WINDS.indexOf(hand.seat) + 1}). The round is <b>{WIND_NAME[hand.round]}</b>.</p>
      <div className="grid grid-cols-7 gap-1">{hand.tiles.map((t, i) => <Tile key={i} code={t} className="w-full" />)}</div>
      {!!hand.bonus?.length && (
        <div className="flex items-center justify-center gap-2">
          <span>Set aside:</span>
          {hand.bonus.map((b, i) => <BonusTile key={i} bonus={b} className="w-11" />)}
        </div>
      )}
    </div>
  );
}

function isRight(q: Question, picked: number) {
  return q.kind === "choice" ? picked === q.answer : (picked === 0) === judge(q.hand).canHu;
}

function Retry({ line, onRetry }: { line: string; onRetry: () => void }) {
  return (
    <div role="status" className="pop space-y-3 rounded-3xl bg-blush p-5 text-ink">
      <p className="text-2xl font-extrabold">✗ {line}</p>
      <button autoFocus className="btn btn-red" onClick={onRetry}>Try again</button>
    </div>
  );
}

function Correct({ q, line, score, onNext }: { q: Question; line: string; score?: Score; onNext: () => void }) {
  const verdict = q.kind === "hu" ? judge(q.hand) : null;
  return (
    <div role="status" className="pop space-y-3 rounded-3xl bg-mint p-5 text-ink">
      <p className="text-2xl font-extrabold">✓ {line}</p>
      <p className="text-lg leading-snug">{q.why}</p>
      {verdict && "shape" in verdict && (
        <div className="flex flex-wrap gap-x-2.5 gap-y-2">
          {[...verdict.shape.melds.map((m) => m.tiles), verdict.shape.pair].map((group, i) => (
            <div key={i} className="flex gap-px">{group.map((t, j) => <Tile key={j} code={t} className="w-7" />)}</div>
          ))}
        </div>
      )}
      {verdict && (
        <p className="font-bold">
          ✅ Checked by algorithm: {verdict.canHu ? `can hu, ${verdict.tai.map((t) => `${t.reason} +${t.value}`).join(", ")}` : verdict.why === "no-tai" ? "4 sets + pair, but 0 tai" : "not 4 sets + a pair"}
        </p>
      )}
      {score && score.answers > 1 && <p>{percent(score)}% of players got this right first try.</p>}
      <button autoFocus className="btn btn-red" onClick={onNext}>Next</button>
    </div>
  );
}

// tries holds each question's first answer, which is the one that scores. Steps before reached are already solved.
type LessonProgress = { at: number; reached: number; tries: Record<string, boolean> };
type Progress = Record<string, LessonProgress | undefined>;
const readProgress = (): Progress => JSON.parse(localStorage.getItem("progress-v3") ?? "{}");
const saveProgress = (lessonId: string, value: Progress[string]) =>
  localStorage.setItem("progress-v3", JSON.stringify({ ...readProgress(), [lessonId]: value }));

function Play({ lesson, scores, record, onDone, onQuit }: {
  lesson: Lesson; scores: Record<string, Score>;
  record: (id: string, ok: boolean) => void; onDone: (correct: number) => void; onQuit: () => void;
}) {
  // Only mounted after a tap, so localStorage is always available here.
  const [progress, setProgress] = useState<LessonProgress>(() => readProgress()[lesson.id] ?? { at: 0, reached: 0, tries: {} });
  const [result, setResult] = useState<{ right: boolean; line: string } | null>(null);
  const { reached, tries } = progress;
  const at = Math.min(progress.at, lesson.steps.length - 1);
  const step = lesson.steps[at];
  const shown = result ?? (at < reached ? { right: true, line: "You got this one already." } : null);

  const update = (change: Partial<LessonProgress>) => {
    const all = { ...progress, ...change };
    setProgress(all);
    saveProgress(lesson.id, all);
  };
  const go = (to: number) => {
    update({ at: to, reached: Math.max(reached, to) });
    setResult(null);
    window.scrollTo(0, 0);
  };
  const answer = (q: Question, picked: number) => {
    const right = isRight(q, picked);
    if (!(q.id in tries)) record(q.id, right);
    update({ tries: { [q.id]: right, ...tries }, reached: right ? Math.max(reached, at + 1) : reached });
    setResult({ right, line: anyOf(right ? PRAISES : ROASTS) });
  };
  const next = () => {
    if (at + 1 < lesson.steps.length) return go(at + 1);
    saveProgress(lesson.id, undefined);
    onDone(lesson.steps.filter((s) => s.kind !== "teach" && tries[s.id]).length);
  };

  return (
    <div className="flex min-h-dvh flex-col gap-6 py-5">
      <div className="flex items-center gap-4">
        <button onClick={() => go(at - 1)} aria-label="Go back" className={`grid size-11 place-items-center text-4xl ${at === 0 ? "invisible" : ""}`}>←</button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-black/25">
          <div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${(100 * (at + (shown?.right ? 1 : 0))) / lesson.steps.length}%` }} />
        </div>
        <button onClick={onQuit} aria-label="Leave lesson" className="grid size-11 place-items-center text-3xl">✕</button>
      </div>

      <div key={at} className="pop flex flex-1 flex-col justify-center gap-7">
        {step.kind === "teach" ? (
          <>
            <h2 className="text-center text-4xl font-extrabold text-balance">{step.title}</h2>
            {step.groups && (step.labels ? <LabelledTiles tiles={step.groups.flat()} labels={step.labels} /> : <TileGroups groups={step.groups} />)}
            {step.seats && <SeatMap show={step.seats} />}
            {step.table && <TableView table={step.table} />}
            {step.bonus && <div className="flex justify-center gap-2">{step.bonus.map((b, i) => <BonusTile key={i} bonus={b} className="w-14" />)}</div>}
            <AhMa>{step.say}</AhMa>
          </>
        ) : (
          <>
            <h2 className="text-center text-4xl font-extrabold text-balance">{step.kind === "hu" ? "Can hu or not?" : step.ask}</h2>
            {step.kind === "hu" ? <HandView hand={step.hand} /> : step.groups && <TileGroups groups={step.groups} />}
            {step.kind === "choice" && step.table && <TableView table={(shown?.right && step.reveal) || step.table} />}
          </>
        )}
      </div>

      {step.kind === "teach" ? (
        <button className="btn btn-red" onClick={next}>Got it</button>
      ) : shown?.right ? (
        <Correct q={step} line={shown.line} score={scores[step.id]} onNext={next} />
      ) : shown ? (
        <Retry line={shown.line} onRetry={() => setResult(null)} />
      ) : step.kind === "hu" ? (
        <div className="grid gap-3">
          <button className="btn btn-red" onClick={() => answer(step, 0)}>HU! 🀄</button>
          <button className="btn btn-plain" onClick={() => answer(step, 1)}>Cannot hu ❌</button>
        </div>
      ) : "text" in step.options[0] ? (
        <div className="grid gap-3">
          {step.options.map((o, i) => <button key={i} className="btn btn-plain" onClick={() => answer(step, i)}>{"text" in o && o.text}</button>)}
        </div>
      ) : (
        <div className="flex justify-center gap-3 pb-4">
          {step.options.map((o, i) => (
            <button key={i} className="transition-transform hover:-translate-y-1 active:translate-y-0" onClick={() => answer(step, i)}>
              {"tile" in o ? <><Tile code={o.tile} className="w-18" />{o.tile in WIND_NAME && <b className="text-xl">{WIND_NAME[o.tile as keyof typeof WIND_NAME]}</b>}</> : "bonus" in o && <BonusTile bonus={o.bonus} className="w-18" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Finish({ lesson, correct, cert, next, onCert, onNext, onHome }: { lesson: Lesson; correct: number; cert?: Cert; next?: Lesson; onCert: (c: Cert) => void; onNext: () => void; onHome: () => void }) {
  const [copied, setCopied] = useState(false);
  const total = lesson.steps.filter((s) => s.kind !== "teach").length;
  const ratio = correct / total;
  const share = async () => {
    const text = `Ah Ma gave me ${correct}/${total} for "${lesson.title}". Can you beat me?`;
    if (navigator.share) return navigator.share({ text, url: location.origin }).catch(() => {});
    await navigator.clipboard.writeText(`${text} ${location.origin}`);
    setCopied(true);
  };
  return (
    <div className="flex min-h-dvh flex-col justify-center gap-7 py-8">
      <div className="pop text-center">
        <p className="text-8xl font-extrabold text-gold">{correct}/{total}</p>
        <h2 className="mt-2 text-3xl font-extrabold">Lesson done!</h2>
        <p className="text-lg">Right on the first try</p>
      </div>
      <AhMa>{ratio === 1 ? "Perfect. Finally, somebody to inherit my mahjong set." : ratio >= 0.6 ? "Not bad. Can join, but bring your own money." : "Aiyo. You pour the tea first, then try again."}</AhMa>
      <div className="grid gap-3">
        {cert && <button className="btn btn-gold" onClick={() => onCert(cert)}>🎓 Collect your {cert.short} cert</button>}
        {!next && <Leaderboard />}
        {next && <button className="btn btn-red" onClick={onNext}>Next: {next.title}</button>}
        <button className="btn btn-plain" onClick={share}>{copied ? "Copied!" : "Challenge a friend"}</button>
        <button className="min-h-11 text-lg font-bold underline" onClick={onHome}>All lessons</button>
      </div>
    </div>
  );
}

const HERO = ["1m", "2m", "3m", "5p", "5p", "5p", "Z", "Z", "Z"];

function CertLadder({ done, onCert }: { done: string[]; onCert: (c: Cert) => void }) {
  const earned = earnedCerts(done);
  return (
    <section>
      <h2 className="pb-2 text-3xl font-extrabold text-gold">Your road to PhD</h2>
      <div className="grid grid-cols-4 gap-2">
        {CERTS.map((c) => {
          const got = earned.includes(c);
          const left = lessonsLeft(c, done);
          return (
            <button key={c.short} disabled={!got} onClick={() => onCert(c)} className={`rounded-2xl px-1 py-3 text-center leading-tight ${got ? "bg-gold text-ink" : "bg-black/20"}`}>
              <span className="block text-4xl" aria-hidden>{got ? "🎓" : "🔒"}</span>
              <b className="block text-xl">{c.short}</b>
              <span className="text-base">{got ? "View cert" : left ? `${left} to go` : "Almost"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Home({ done, onPick, onCert }: { done: string[]; onPick: (l: Lesson) => void; onCert: (c: Cert) => void }) {
  const upNext = LESSONS.find((l) => !done.includes(l.id)) ?? LESSONS[0];
  return (
    <div className="space-y-8 py-8">
      <header className="space-y-6">
        <h1 className="text-center text-6xl leading-[0.95] font-extrabold text-balance">How to Mahjong</h1>
        <div className="grid grid-cols-9 gap-1" aria-hidden>
          {HERO.map((t, i) => <div key={i} className="deal" style={{ animationDelay: `${i * 70}ms` }}><Tile code={t} className="w-full" /></div>)}
        </div>
        <AhMa>Come, Ah Ma teach you how to win. From zero also can. Don&apos;t embarrass me.</AhMa>
        {done.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-black/25">
              <div className="h-full rounded-full bg-gold" style={{ width: `${(100 * done.length) / LESSONS.length}%` }} />
            </div>
            <b>{done.length} of {LESSONS.length} lessons</b>
          </div>
        )}
        <button className="btn btn-red" onClick={() => onPick(upNext)}>{done.length === 0 ? "Teach me, Ah Ma" : done.length < LESSONS.length ? `Continue: ${upNext.title}` : "Start again"}</button>
      </header>
      <CertLadder done={done} onCert={onCert} />
      <ol className="space-y-3">
        {LESSONS.map((l, i) => (
          <li key={l.id}>
            {l.part !== LESSONS[i - 1]?.part && <h2 className="pt-4 pb-2 text-3xl font-extrabold text-gold">{l.part}</h2>}
            <button onClick={() => onPick(l)} className="flex w-full items-center gap-4 rounded-3xl bg-black/20 p-3 text-left transition-colors hover:bg-black/30">
              <Tile code={l.tile} className="w-12 shrink-0" />
              <span className="flex-1">
                <span className="block text-2xl leading-tight font-bold">{l.title}</span>
                <span className="block text-lg leading-snug text-white/85">{l.blurb}</span>
              </span>
              {done.includes(l.id) && <span className="pr-2 text-3xl text-gold" aria-label="Done">✓</span>}
            </button>
          </li>
        ))}
      </ol>
      {done.includes("final") && <Leaderboard />}
      <p className="text-center text-white/85">
        Rules based on <a className="underline" href="https://thesmartlocal.com/read/mahjong-rules-singapore/">TheSmartLocal&apos;s mahjong guide</a>. Every house counts tai differently, so ask before you play.
      </p>
    </div>
  );
}

type Screen = { at: "home" } | { at: "play"; lesson: Lesson } | { at: "finish"; lesson: Lesson; correct: number } | { at: "cert"; cert: Cert };

export default function Game() {
  const [screen, setScreen] = useState<Screen>({ at: "home" });
  const [done, setDone] = useState<string[]>([]);
  const { scores, record } = useRoom();

  useEffect(() => { setDone(JSON.parse(localStorage.getItem("done") ?? "[]")); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  // Leaving home adds one history entry, so a phone's back swipe returns to the lessons instead of leaving the site.
  useEffect(() => {
    const showHome = () => setScreen({ at: "home" });
    window.addEventListener("popstate", showHome);
    return () => window.removeEventListener("popstate", showHome);
  }, []);
  // Switching screens first removes the button, so a double tap can't go back twice and leave the site.
  const home = () => {
    setScreen({ at: "home" });
    window.history.back();
  };
  const leaveHome = (to: Screen) => {
    if (screen.at === "home") window.history.pushState(null, "");
    setScreen(to);
  };
  const play = (lesson: Lesson) => leaveHome({ at: "play", lesson });
  const showCert = (cert: Cert) => leaveHome({ at: "cert", cert });
  const finish = (lesson: Lesson, correct: number) => {
    const all = [...new Set([...done, lesson.id])];
    localStorage.setItem("done", JSON.stringify(all));
    setDone(all);
    setScreen({ at: "finish", lesson, correct });
  };

  if (screen.at === "home") return <Home done={done} onPick={play} onCert={showCert} />;
  if (screen.at === "cert") return <Certificate cert={screen.cert} onBack={home} />;
  const { lesson } = screen;
  if (screen.at === "play") return <Play key={lesson.id} lesson={lesson} scores={scores} record={record} onDone={(n) => finish(lesson, n)} onQuit={home} />;
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  // Filling the last gap can unlock several certs at once, so hand over the highest.
  const earned = earnedCerts(done);
  const cert = earned.some((c) => c.part === lesson.part) ? earned.at(-1) : undefined;
  return <Finish lesson={lesson} correct={screen.correct} next={next} cert={cert} onCert={showCert} onNext={() => play(next)} onHome={home} />;
}
