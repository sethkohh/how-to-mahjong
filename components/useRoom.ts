"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type Score = { answers: number; correct: number };
const add = (s: Score | undefined, ok: boolean): Score => ({
  answers: (s?.answers ?? 0) + 1,
  correct: (s?.correct ?? 0) + (ok ? 1 : 0),
});

export function playerId() {
  let id = localStorage.getItem("player");
  if (!id) localStorage.setItem("player", (id = crypto.randomUUID()));
  return id;
}

/** Live scores for the whole room. Stays empty if Supabase is unreachable, and lessons still work. */
export function useRoom() {
  const [scores, setScores] = useState<Record<string, Score>>({});
  const [players, setPlayers] = useState(0);

  useEffect(() => {
    supabase.from("question_stats").select("*").then(({ data }) => {
      if (data) setScores(Object.fromEntries(data.map((r) => [r.question_id, { answers: r.answers, correct: r.correct }])));
    });
    supabase.from("room_stats").select("players").single().then(({ data }) => data && setPlayers(data.players));
    const channel = supabase
      .channel("attempts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "attempts" }, ({ new: row }) =>
        setScores((s) => ({ ...s, [row.question_id]: add(s[row.question_id], row.correct) })),
      )
      .subscribe();
    return () => void supabase.removeChannel(channel);
  }, []);

  // Only a player's first answer counts: the primary key rejects the rest.
  const record = (question_id: string, correct: boolean) =>
    void supabase.from("attempts").insert({ player_id: playerId(), question_id, correct }).then(() => {});

  return { scores, players, record };
}
