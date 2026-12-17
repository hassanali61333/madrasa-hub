"use client";

import { useEffect, useRef, useState } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Assalam o Alaikum! hm ap ke kia madad kar saktain hain" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "bot", text: data.answer }]);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Network masla hai, dobara try karein." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col p-4">
      <h1 className="mb-3 text-xl font-bold">Madrassa Hub Assistant</h1>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-lg border p-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              dir="auto"
              className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 ${
                m.role === "user" ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-900"
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}
        {loading && <p className="text-sm opacity-70">Jawab likha ja raha hai...</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={300}
          dir="auto"
          placeholder="Apna sawal likhein..."
          className="flex-1 rounded border p-2"
        />
        <button
          disabled={loading || !input.trim()}
          className="rounded bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          Bhejein
        </button>
      </form>
    </main>
  );
}