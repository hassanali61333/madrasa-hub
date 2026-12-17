"use client";

import { useState } from "react";

const fields = [
  ["name", "Course ka naam"],
  ["category", "Category"],
  ["description", "Tafseel"],
  ["duration", "Muddat"],
  ["timing", "Auqaat"],
  ["seats", "Seats", "number"],
  ["eligibility", "Ahliyat"],
  ["ageLimit", "Umar"],
  ["documents", "Documents (comma se alag karein)"],
  ["admissionFee", "Admission fee", "number"],
  ["monthlyFee", "Mahana fee", "number"],
  ["hostelFee", "Hostel fee", "number"],
  ["scholarship", "Scholarship"],
  ["applyStartDate", "Apply shuru", "date"],
  ["lastDate", "Last date", "date"],
  ["testDate", "Test date", "date"],
  ["classStartDate", "Classes shuru", "date"],
  ["howToApply", "Apply ka tareeqa"],
  ["contactPhone", "Phone"],
  ["email", "Email", "email"],
  ["address", "Pata"],
];

export default function AddProgram() {
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);

  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const key = data.adminKey;
    delete data.adminKey;

    for (const k in data) if (data[k] === "") delete data[k];
    if (data.documents)
      data.documents = data.documents.split(",").map((d) => d.trim());
    data.hostelAvailable = data.hostelAvailable === "on";

    const res = await fetch("/api/programs/add", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-key": key },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setOk(res.ok);
    setMsg(res.ok ? "Course save ho gaya ✅" : json.error || "Kuch ghalat hua");
    if (res.ok) form.reset();
  }

  const inputCls =
    "mt-1 w-full rounded-xl border border-orange-200 bg-white p-2.5 text-sm text-neutral-800 shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-orange-50/40 px-4 py-8">
      <form
        onSubmit={save}
        className="mx-auto max-w-xl space-y-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
      >
        {/* Header */}
        <div className="border-b border-orange-100 pb-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-orange-600">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Admin
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-neutral-900">
            Naya Course
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Course ki tamam tafseel darj karein.
          </p>
        </div>

        {/* Fields */}
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([name, label, type = "text"]) => (
            <label
              key={name}
              className={`block text-sm font-medium text-neutral-700 ${
                name === "description" || name === "documents"
                  ? "sm:col-span-2"
                  : ""
              }`}
            >
              {label}
              <input
                name={name}
                type={type}
                required={name === "name"}
                className={inputCls}
              />
            </label>
          ))}
        </div>

        {/* Gender */}
        <label className="block text-sm font-medium text-neutral-700">
          Kis ke liye
          <select name="gender" defaultValue="Both" className={inputCls}>
            <option>Both</option>
            <option>Boys</option>
            <option>Girls</option>
          </select>
        </label>

        {/* Hostel checkbox */}
        <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
          <input
            name="hostelAvailable"
            type="checkbox"
            className="h-4 w-4 rounded border-orange-300 text-orange-500 accent-orange-500 focus:ring-orange-400"
          />
          Hostel mojood hai
        </label>

        {/* Admin key */}
        <input
          name="adminKey"
          type="password"
          placeholder="Admin password"
          required
          className={inputCls}
        />

        {/* Submit */}
        <button className="w-full rounded-xl bg-orange-500 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-300 active:scale-[0.99]">
          Save Course
        </button>

        {/* Message */}
        {msg && (
          <p
            className={`rounded-xl px-3 py-2 text-sm font-medium ${
              ok
                ? "border border-green-200 bg-green-50 text-green-700"
                : "border border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {msg}
          </p>
        )}
      </form>
    </main>
  );
}