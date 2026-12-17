"use client";

import { useEffect, useState } from "react";

const date = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Karachi",
      })
    : "—";

const rs = (n) => (n ? `Rs. ${n.toLocaleString("en-PK")}` : "Free");

// Last date ke din raat 12 baje (Pakistan) tak apply khula rahega
const day = (d) =>
  new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
const isClosed = (d) => d && day(d) < day(Date.now());

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-orange-100 py-1.5 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right font-medium text-neutral-800">{value}</span>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
      <div className="flex justify-between gap-2">
        <div className="h-5 w-1/2 rounded bg-orange-100" />
        <div className="h-5 w-16 rounded-full bg-orange-100" />
      </div>
      <div className="mt-3 h-3 w-full rounded bg-orange-50" />
      <div className="mt-2 h-3 w-2/3 rounded bg-orange-50" />
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-orange-50" />
        <div className="h-3 w-full rounded bg-orange-50" />
        <div className="h-3 w-full rounded bg-orange-50" />
      </div>
    </div>
  );
}

export default function AdmissionsPage() {
  const [q, setQ] = useState("");
  const [programs, setPrograms] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/programs?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error();
        setPrograms((await res.json()).programs);
        setStatus("ok");
      } catch {
        if (!ctrl.signal.aborted) setStatus("error");
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-orange-50/40 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-orange-600">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Admissions Open
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900">
            Admissions
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Apne liye behtareen course talash karein aur apply karein.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-orange-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Course talash karein (Hifz, Nazra...)"
            className="w-full rounded-xl border border-orange-200 bg-white py-3 pl-10 pr-4 text-sm text-neutral-800 shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
        </div>

        {/* States */}
        {status === "loading" && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Data load nahi ho saka. Dobara koshish karein.
          </div>
        )}

        {status === "ok" && programs.length === 0 && (
          <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-orange-700">
            Koi course nahi mila.
          </div>
        )}

        {/* Cards */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {status === "ok" &&
            programs.map((p) => {
              const closed = isClosed(p.lastDate);
              return (
                <article
                  key={p._id}
                  className="group relative overflow-hidden rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg hover:shadow-orange-100"
                >
                  {/* top accent bar */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600" />

                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-neutral-900">
                      {p.name}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        closed
                          ? "bg-neutral-100 text-neutral-500"
                          : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      {closed ? "Band" : "Khula hai"}
                    </span>
                  </div>

                  <p className="mb-3 mt-1 text-sm text-neutral-500">
                    {p.description}
                  </p>

                  <Row label="Last date" value={date(p.lastDate)} />
                  <Row label="Admission fee" value={rs(p.admissionFee)} />
                  <Row label="Mahana fee" value={rs(p.monthlyFee)} />

                  <details className="group/details mt-3">
                    <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-orange-600 transition hover:text-orange-700">
                      <svg
                        className="h-4 w-4 transition-transform group-open/details:rotate-90"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                      Mukammal tafseel
                    </summary>
                    <div className="mt-2">
                      <Row label="Category" value={p.category} />
                      <Row label="Muddat" value={p.duration} />
                      <Row label="Kis ke liye" value={p.gender} />
                      <Row label="Auqaat" value={p.timing} />
                      <Row label="Seats" value={p.seats} />
                      <Row label="Ahliyat" value={p.eligibility} />
                      <Row label="Umar" value={p.ageLimit} />
                      <Row
                        label="Documents"
                        value={p.documents?.join(", ")}
                      />
                      <Row
                        label="Hostel"
                        value={p.hostelAvailable ? rs(p.hostelFee) : "Nahi"}
                      />
                      <Row label="Scholarship" value={p.scholarship} />
                      <Row
                        label="Apply shuru"
                        value={date(p.applyStartDate)}
                      />
                      <Row label="Test" value={date(p.testDate)} />
                      <Row
                        label="Classes shuru"
                        value={date(p.classStartDate)}
                      />
                      <Row label="Apply ka tareeqa" value={p.howToApply} />
                      <Row label="Phone" value={p.contactPhone} />
                      <Row label="Email" value={p.email} />
                      <Row label="Pata" value={p.address} />
                    </div>
                  </details>
                </article>
              );
            })}
        </div>
      </div>
    </main>
  );
}