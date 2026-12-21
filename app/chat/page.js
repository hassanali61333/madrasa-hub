"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const suggestions = [
  { icon: "📅", text: "Admission kab tak khula hai?" },
  { icon: "📚", text: "Kaun kaun se programs hain?" },
 
];

function BotAvatar({ size = "normal" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-200 ${
        size === "small" ? "h-9 w-9" : "h-12 w-12"
      }`}
    >
      <svg
        width={size === "small" ? 20 : 26}
        height={size === "small" ? 20 : 26}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="8" width="16" height="12" rx="4" />
        <path d="M12 8V4" />
        <circle cx="12" cy="3" r="1" />
        <circle cx="9" cy="14" r="1" />
        <circle cx="15" cy="14" r="1" />
        <path d="M9 17h6" />
      </svg>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Assalam o Alaikum! 👋\n\nMadrassa Hub mein khush aamdeed. Main aapki admissions, programs aur fees ke mutaliq madad kar sakta hoon.\n\nAap kya jaanna chahenge?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  async function ask(raw) {
    const question = raw.trim();

    if (!question || busyRef.current) return;

    busyRef.current = true;
    setLoading(true);
    setInput("");

    setMessages((prev) => [
      ...prev,
      { role: "user", text: question },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error("Server error");
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: data.answer || "Maaf kijiye, jawab nahi mila.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Maaf kijiye, connection mein masla hai. Dobara try karein.",
        },
      ]);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    ask(input);
  }

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <main className="relative flex h-dvh min-h-0 items-center justify-center overflow-hidden bg-[#FFF7ED] p-0 sm:p-5 lg:p-8">
      <style>{`
        @keyframes messageIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }

        .message-in {
          animation: messageIn .3s ease-out both;
        }

        .typing-dot {
          animation: typing 1s infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .message-in, .typing-dot {
            animation: none;
          }
        }
      `}</style>

      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-orange-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-amber-200/60 blur-3xl" />

      {/* Main Chat Card */}
      <section className="relative z-10 flex h-full min-h-0 w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl shadow-orange-900/10 sm:max-h-[850px] sm:rounded-[28px] sm:border sm:border-orange-100">

        {/* HEADER */}
        <header className="relative flex shrink-0 items-center justify-between border-b border-orange-100 bg-white px-4 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/login"
              aria-label="Go back"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 text-gray-600 transition hover:bg-orange-50"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>

            <div className="relative shrink-0">
              <Image
                src="/logo.jpeg"
                alt="Madrassa Hub"
                width={48}
                height={48}
                loading="eager"
                className="h-12 w-12 rounded-2xl border border-orange-100 object-cover"
              />
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-500" />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-gray-900 sm:text-lg">
                Madrassa Hub
              </h1>

              <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                AI Assistant
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-4 py-2 sm:flex">
            <span className="text-lg">✨</span>
            <span className="text-xs font-semibold text-orange-700">
              Here to help you
            </span>
          </div>
        </header>

        {/* CHAT MESSAGES */}
        <div
          ref={scrollRef}
          role="log"
          aria-label="Chat messages"
          aria-live="polite"
          className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain bg-gradient-to-b from-[#FFFBF7] to-white px-4 py-6 sm:px-10 sm:py-8"
        >
          {/* Date label */}
          <div className="flex justify-center">
            <span className="rounded-full border border-orange-100 bg-white px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 shadow-sm">
              Your Conversation
            </span>
          </div>

          {messages.map((message, index) => {
            const isUser = message.role === "user";

            return (
              <div
                key={index}
                className={`message-in flex items-end gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && <BotAvatar size="small" />}

                <div
                  className={`flex max-w-[82%] flex-col gap-1 sm:max-w-[70%] ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <span className="px-1 text-[11px] font-semibold text-gray-400">
                    {isUser ? "You" : "Madrassa Assistant"}
                  </span>

                  <div
                    dir="auto"
                    className={`whitespace-pre-wrap break-words px-4 py-3 text-[14px] leading-7 shadow-sm sm:text-[15px] ${
                      isUser
                        ? "rounded-2xl rounded-br-md bg-gradient-to-br from-orange-500 to-orange-600 text-white"
                        : "rounded-2xl rounded-bl-md border border-orange-100 bg-white text-gray-700"
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing */}
          {loading && (
            <div className="message-in flex items-end gap-3">
              <BotAvatar size="small" />

              <div className="rounded-2xl rounded-bl-md border border-orange-100 bg-white px-5 py-4 shadow-sm">
                <span className="sr-only">
                  Assistant jawab likh raha hai
                </span>

                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="typing-dot h-2 w-2 rounded-full bg-orange-400"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Suggestions */}
          {showSuggestions && (
            <div className="message-in pt-3 sm:pl-12">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Suggested Questions
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestions.map((item) => (
                  <button
                    key={item.text}
                    type="button"
                    onClick={() => ask(item.text)}
                    className="group flex items-center gap-3 rounded-2xl border border-orange-100 bg-white px-4 py-3 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg group-hover:bg-orange-100">
                      {item.icon}
                    </span>

                    <span className="flex-1 text-sm font-medium text-gray-700">
                      {item.text}
                    </span>

                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="shrink-0 text-orange-400"
                    >
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="shrink-0 border-t border-orange-100 bg-white px-3 pb-3 pt-3 sm:px-8 sm:pb-5 sm:pt-4">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-[#FFFAF5] p-2 transition focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100 sm:gap-3"
          >
            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 sm:flex">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z" />
              </svg>
            </div>

            <label htmlFor="chat-input" className="sr-only">
              Apna sawal likhein
            </label>

            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              autoComplete="off"
              dir="auto"
              placeholder="Apna sawal yahan likhein..."
              className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 font-semibold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
            >
              <span className="hidden text-sm sm:inline">
                Send
              </span>

              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 2 11 13" />
                <path d="m22 2-7 20-4-9-9-4Z" />
              </svg>
            </button>
          </form>

          <p className="mt-3 hidden text-center text-[11px] text-gray-400 sm:block">
            ✨ Powered by Madrassa Hub AI • Your learning companion
          </p>
        </div>
      </section>
    </main>
  );
}