"use client";
import { useEffect, useState } from "react";
import { nickname } from "@/lib/nickname";
import { supabase } from "@/lib/supabase";
import { playerId } from "./useRoom";

type Row = { player_id: string; correct: number; place: number };
const MEDAL = ["🥇", "🥈", "🥉"];

export function Leaderboard() {
  const [rows, setRows] = useState<Row[]>([]);
  const [me, setMe] = useState<Row | null>(null);
  const [myId, setMyId] = useState("");

  useEffect(() => {
    const id = playerId();
    setMyId(id);
    const load = async () => {
      const board = () => supabase.from("leaderboard").select("*");
      const [top, mine] = await Promise.all([board().order("place").limit(5), board().eq("player_id", id).maybeSingle()]);
      if (top.data) setRows(top.data);
      setMe(mine.data);
    };
    load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, []);

  if (rows.length === 0) return null;
  const shown = me && !rows.some((r) => r.player_id === me.player_id) ? [...rows, me] : rows;
  return (
    <section className="rounded-3xl bg-white p-5 text-ink">
      <h2 className="text-2xl font-extrabold">Ah Ma&apos;s favourites</h2>
      {myId && <p className="text-lg leading-snug">You are <b>{nickname(myId)}</b>. {me ? "Only first tries count." : "Get one right to join."}</p>}
      <ol className="mt-3 space-y-1">
        {shown.map((r) => (
          <li key={r.player_id} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-lg ${r.player_id === myId ? "bg-gold font-bold" : ""}`}>
            <span className="w-8 text-center">{MEDAL[r.place - 1] ?? r.place}</span>
            <span className="flex-1 truncate">{nickname(r.player_id)}{r.player_id === myId && " (you)"}</span>
            <span className="tabular-nums">{r.correct}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
