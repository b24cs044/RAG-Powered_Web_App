"use client";
import { useEffect, useRef, useState } from "react";
import Markdown from "./Markdown";
import Sidebar from "./Sidebar";
import { api, Doc, Msg, Quiz } from "@/lib/api";

export default function Workspace({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [docId, setDocId] = useState("");
  const [url, setUrl] = useState("");
  const [tab, setTab] = useState("Chat");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [question, setQuestion] = useState("");
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState<Quiz[]>([]);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const wide = () => window.matchMedia("(min-width: 800px)").matches;

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    setError("");
    try { await task(); } catch (e) { setError((e as Error).message); }
    setBusy("");
  }
  const loadDocs = async () => setDocs((await (await api("/api/documents")).json()).documents);
  useEffect(() => { setOpen(wide()); run("Loading", loadDocs); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages]);

  async function load(id: string) {
    setDocId(id); setTab("Chat"); setMessages([]); setSummary(""); setQuiz([]); setUrl("");
    if (!id) return;
    const data = await (await api(`/api/documents?id=${id}`)).json();
    setUrl(data.url); setMessages(data.messages);
  }
  const select = (id: string) => { if (!wide()) setOpen(false); run("Opening", () => load(id)); };

  const remove = (doc: Doc) => {
    if (!confirm(`Delete "${doc.name}" and its chat?`)) return;
    run("Deleting", async () => {
      await api(`/api/documents?id=${doc.id}`, { method: "DELETE" });
      if (doc.id === docId) await load("");
      await loadDocs();
    });
  };

  const upload = (file?: File) => file && run("Reading your PDF", async () => {
    const form = new FormData();
    form.set("file", file);
    const { documentId } = await (await api("/api/upload", { method: "POST", body: form })).json();
    await loadDocs();
    await load(documentId);
  });

  const ask = (q = question.trim()) => {
    if (!q || busy) return;
    setQuestion("");
    const before = messages;
    setMessages([...before, { role: "user", content: q }, { role: "model", content: "" }]);
    run("Answering", async () => {
      try {
        const res = await api("/api/chat", { method: "POST", body: JSON.stringify({ question: q, documentId: docId }) });
        const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
        let raw = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          raw += value;
          const cut = raw.indexOf("\n");
          if (cut > 0) setMessages([...before, { role: "user", content: q },
            { role: "model", content: raw.slice(cut + 1), sources: JSON.parse(raw.slice(0, cut)) }]);
        }
      } catch (e) {
        setMessages(before);
        setQuestion(q);
        throw e;
      }
    });
  };

  const show = (next: string) => {
    setTab(next);
    if (next === "Chat" || (next === "Summary" ? summary : quiz.length)) return;
    run(next === "Quiz" ? "Writing your quiz" : "Summarizing", async () => {
      const data = await (await api("/api/study", { method: "POST", body: JSON.stringify({ documentId: docId, type: next.toLowerCase() }) })).json();
      if (next === "Quiz") { setQuiz(data.quiz); setPicked({}); } else setSummary(data.summary);
    });
  };

  const page = (n: number, key?: number) => <a key={key} className="cite" href={`${url}#page=${n}`} target="_blank">page {n}</a>;
  const doc = docs.find((d) => d.id === docId);

  return (
    <div className="shell">
      <Sidebar open={open} docs={docs} active={docId} email={email} busy={!!busy}
        onToggle={() => setOpen(!open)} onSelect={select} onDelete={remove} />
      <main className="main">
        <header>
          {!open && <button className="ghost" onClick={() => setOpen(true)} aria-label="Open sidebar">☰</button>}
          <span className="title">{doc?.name ?? "New chat"}</span>
          {docId && <div className="tabs">{["Chat", "Summary", "Quiz"].map((t) =>
            <button key={t} aria-pressed={tab === t} disabled={!!busy} onClick={() => show(t)}>{t}</button>)}</div>}
        </header>
        <div className="scroll"><div className="column">
          {!docId && (
            <div className="empty">
              <h1>What are we studying?</h1>
              <label className="drop" onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if (!busy) upload(e.dataTransfer.files[0]); }}>
                <strong>Upload a PDF</strong>
                <span className="muted">Click or drop a file here. Up to 4 MB and 40 pages.</span>
                <input type="file" accept=".pdf" hidden disabled={!!busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              <p className="muted">Or pick a document from the sidebar.</p>
            </div>
          )}
          {docId && tab === "Chat" && !messages.length && !busy && (
            <div className="empty">
              <h1>Ask about this document</h1>
              {["What are the main ideas?", "List the key definitions.", "What should I revise first?"].map((s) =>
                <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}
          {tab === "Chat" && messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {!m.content ? <span className="dots" aria-label="Thinking"><i /><i /><i /></span>
                : m.role === "user" ? m.content : <Markdown text={m.content} />}
              {m.sources?.length ? <div className="sources">{m.sources.map((s, j) => <span key={j}>[{j + 1}] {page(s.page)}</span>)}</div> : null}
            </div>
          ))}
          {tab === "Summary" && <article className="msg model"><Markdown text={summary} /></article>}
          {tab === "Quiz" && quiz.map((item, i) => (
            <section key={i} className="question">
              <h2>{item.q}</h2>
              {item.options.map((o, j) => (
                <button key={j} disabled={i in picked} onClick={() => setPicked({ ...picked, [i]: j })}
                  className={i in picked && j === item.answer ? "option right" : picked[i] === j ? "option wrong" : "option"}>{o}</button>
              ))}
              {i in picked && <p>{picked[i] === item.answer ? "Correct." : "Not quite."} See {page(item.page)}</p>}
            </section>
          ))}
          <div ref={end} />
        </div></div>
        <footer className="column">
          {busy && <p role="status" className="muted">{busy}…</p>}
          {error && <p role="alert">{error}</p>}
          {docId && tab === "Chat" && (
            <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(); }}>
              <textarea rows={1} value={question} placeholder="Ask about your notes" aria-label="Question"
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(); } }} />
              <button className="primary" disabled={!!busy || !question.trim()}>Ask</button>
            </form>
          )}
        </footer>
      </main>
    </div>
  );
}