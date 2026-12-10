import { createClient } from "@supabase/supabase-js";

// The publishable key is meant to ship to browsers. Row level security guards the data.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://sknhaboaanoshipicpki.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_tpe_qDPegh6omug30JLk8A_pYxp5j1g",
);
