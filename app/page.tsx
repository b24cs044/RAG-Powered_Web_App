"use client";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import AuthScreen from "../components/AuthScreen";
import Workspace from "../components/Workspace";
import { supabase } from "../lib/api";

export default function Home() {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined) return null;
  return session ? <Workspace key={session.user.id} email={session.user.email ?? ""} /> : <AuthScreen />;
}