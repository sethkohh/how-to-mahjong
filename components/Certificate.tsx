"use client";
import { useState } from "react";
import { type Cert } from "@/lib/certs";
import { nickname } from "@/lib/nickname";
import { playerId } from "./useRoom";

// Only mounted after a tap, so localStorage is always available here.
export function Certificate({ cert, onBack }: { cert: Cert; onBack: () => void }) {
  const [name, setName] = useState(() => localStorage.getItem("name") ?? nickname(playerId()));
  const [copied, setCopied] = useState(false);
  const rename = (value: string) => {
    setName(value);
    localStorage.setItem("name", value);
  };
  const share = async () => {
    const text = `I now have a ${cert.title}, Ah Ma approved. Can you get yours?`;
    if (navigator.share) return navigator.share({ text, url: location.origin }).catch(() => {});
    await navigator.clipboard.writeText(`${text} ${location.origin}`);
    setCopied(true);
  };

  return (
    <div className="flex min-h-dvh flex-col justify-center gap-5 py-6">
      <section className="cert pop bg-[#fffaea] px-5 py-7 text-center text-ink">
        <p className="text-xl font-extrabold tracking-wide text-[#0b5d4b]">Ah Ma University</p>
        <p className="mt-4 text-lg">This certifies that</p>
        <input
          aria-label="Your name" value={name} maxLength={20} spellCheck={false} onChange={(e) => rename(e.target.value)}
          className="w-full border-b-2 border-dashed border-[#b98a1c] bg-transparent text-center text-2xl font-extrabold"
        />
        <p className="mt-3 text-lg">has been awarded the</p>
        <h1 className="mt-1 text-4xl leading-[1.05] font-extrabold text-balance text-[#b3121f]">{cert.title}</h1>
        <p className="mt-3 text-lg leading-snug text-balance">{cert.reason}</p>
        <div className="mt-6 flex items-end justify-between gap-3">
          <div className="text-left leading-tight">
            <span className="text-5xl" aria-hidden>👵🏻</span>
            <p className="mt-1 border-t-2 border-ink pt-1 font-bold">Ah Ma</p>
            <p>Professor of Shouting</p>
          </div>
          <div className="stamp" role="img" aria-label="Ah Ma approved stamp">
            <span lang="zh-Hant" className="block text-3xl leading-none">阿嬤認證</span>
            <span className="block text-base font-extrabold">AH MA APPROVED</span>
          </div>
        </div>
        <p className="mt-5 text-sm">Not recognised by any university, or your mother.</p>
      </section>
      <p className="text-center text-lg">Tap the name to change it, then screenshot to show off.</p>
      <div className="grid gap-3">
        <button className="btn btn-red" onClick={share}>{copied ? "Copied!" : "Show off"}</button>
        <button className="min-h-11 text-lg font-bold underline" onClick={onBack}>All lessons</button>
      </div>
    </div>
  );
}
