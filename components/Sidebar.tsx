"use client";
import { useState } from "react";
import ThemeButton from "./ThemeButton";
import { Doc, supabase } from "@/lib/api";

type Props = {
  open: boolean; docs: Doc[]; active: string; email: string; busy: boolean;
  onToggle: () => void; onSelect: (id: string) => void; onDelete: (doc: Doc) => void;
};

export default function Sidebar({ open, docs, active, email, busy, onToggle, onSelect, onDelete }: Props) {
  const [query, setQuery] = useState("");
  const shown = docs.filter((d) => d.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      {open && <div className="scrim" onClick={onToggle} />}
      <aside className={open ? "side open" : "side"} inert={!open}>
        <div className="row">
          <span className="brand">NoteCite</span>
          <button className="ghost" onClick={onToggle} aria-label="Close sidebar">✕</button>
        </div>
        <button className="primary" disabled={busy} onClick={() => onSelect("")}>+ New chat</button>
        <input placeholder="Search documents" aria-label="Search documents" value={query} onChange={(e) => setQuery(e.target.value)} />
        <h3>Your documents</h3>
        <nav>
          {shown.map((d) => (
            <div key={d.id} className={d.id === active ? "item active" : "item"}>
              <button disabled={busy} onClick={() => onSelect(d.id)} title={d.name}>{d.name}</button>
              <button disabled={busy} onClick={() => onDelete(d)} aria-label={`Delete ${d.name}`}>✕</button>
            </div>
          ))}
          {!shown.length && <p className="muted">{docs.length ? "No matches." : "Upload a PDF to begin."}</p>}
        </nav>
        <details className="account">
          <summary><span className="avatar" aria-hidden="true">{email.charAt(0).toUpperCase()}</span>{email}</summary>
          <ThemeButton />
          <button className="danger" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </details>
      </aside>
    </>
  );
}