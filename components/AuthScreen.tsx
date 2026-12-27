"use client";
import { SubmitEvent, useState } from "react";
import ThemeButton from "./ThemeButton";
import { supabase } from "../lib/api";

export default function AuthScreen() {
  const [signUp, setSignUp] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const creds = { email: String(form.get("email")), password: String(form.get("password")) };
    setBusy(true);
    setNote("");
    const { data, error } = signUp
      ? await supabase.auth.signUp({ ...creds, options: { emailRedirectTo: location.origin } })
      : await supabase.auth.signInWithPassword(creds);
    setNote(error?.message ?? (data.session ? "" : "Check your email to confirm your account."));
    setBusy(false);
  }

  return (
    <main className="auth">
      <ThemeButton className="corner" />
      <section className="pitch">
        <div className="wordmark">NoteCite</div>
        <h1>Stop scrolling. Start asking.</h1>
        <p>Upload your notes and find the answer, and its page, in moments.</p>
      </section>
      <form className="card" onSubmit={submit}>
        <h2>{signUp ? "Create your account" : "Welcome back"}</h2>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required minLength={6} autoComplete={signUp ? "new-password" : "current-password"} /></label>
        <button className="primary" disabled={busy}>{busy ? "Please wait…" : signUp ? "Sign up" : "Sign in"}</button>
        <p role="status">{note}</p>
        <button type="button" className="ghost" onClick={() => { setSignUp(!signUp); setNote(""); }}>
          {signUp ? "I already have an account" : "Create an account"}
        </button>
      </form>
    </main>
  );
}