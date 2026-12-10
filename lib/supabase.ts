import { createClient } from "@supabase/supabase-js";

// The publishable key is meant to ship to browsers. Row level security guards the data.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://julckrwswgechlbtecgs.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_aexcyQ1efEM2YhfA9GJlxw_uMtF-QHy",
);
