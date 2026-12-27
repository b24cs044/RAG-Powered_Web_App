import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export async function api(path: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(path, { ...init, headers: { Authorization: `Bearer ${data.session?.access_token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Request failed. Try again.");
  return res;
}

export function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
}

export type Doc = { id: string; name: string };
export type Msg = { role: string; content: string; sources?: { page: number }[] };
export type Quiz = { q: string; options: string[]; answer: number; page: number };