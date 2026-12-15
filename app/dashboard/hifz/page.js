"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Table, Loading, ErrorBox } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import { hifzService, studentService } from "@/services/apiservice";
import { today } from "@/lib/dates";

const blank = () => ({ date: today(), sabaq: "", sabqi: "", manzil: "", quality: "good", note: "" });

export default function Hifz() {
  const { t } = useLang();
  const isAdmin = useUser().role === "admin";
  const [studentId, setStudentId] = useState("");
  const [form, setForm] = useState(blank);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  const students = useService(() => studentService.list());
  const history = useService(async () => (studentId ? hifzService.list({ studentId }) : null), studentId);

  if (!students.data) return <Loading error={students.error} />;
  const ready = history.data && history.data.studentId === studentId;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function run(action) {
    setBusy(true);
    setActionError("");
    try {
      await action();
      await history.reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function save(e) {
    e.preventDefault();
    run(async () => {
      await hifzService.create({ ...form, studentId });
      setForm(blank());
    });
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("hifz")}</h2>
      <div className="row">
        <select
          value={studentId}
          onChange={(e) => {
            setStudentId(e.target.value);
            setForm(blank());
            setActionError("");
          }}
          aria-label={t("students")}
        >
          <option value="">{t("selectStudent")}</option>
          {students.data.students.map((s) => (
            <option key={s.id} value={s.id}>{s.name} — {s.className} #{s.rollNo}</option>
          ))}
        </select>
      </div>

      {studentId && (
        <>
          <form className="card form" onSubmit={save}>
            <label>
              <span>{t("date")}</span>
              <input type="date" max={today()} value={form.date} onChange={set("date")} required />
            </label>
            {["sabaq", "sabqi", "manzil", "note"].map((key) => (
              <label key={key}>
                <span>{t(key)}</span>
                <input value={form[key]} onChange={set(key)} maxLength={200} dir="auto" />
              </label>
            ))}
            <label>
              <span>{t("quality")}</span>
              <select value={form.quality} onChange={set("quality")}>
                {["excellent", "good", "weak"].map((q) => <option key={q} value={q}>{t(q)}</option>)}
              </select>
            </label>
            <div className="row">
              <button className="btn" disabled={busy}>{t("save")}</button>
            </div>
          </form>

          <ErrorBox code={actionError || history.error} />

          {!ready ? (
            !history.error && <Loading />
          ) : (
            <Table
              heads={["date", "sabaq", "sabqi", "manzil", "quality", "note", ...(isAdmin ? ["actions"] : [])]}
              rows={history.data.logs.map((r) => ({
                key: r.id,
                cells: [
                  <bdi key="d" dir="ltr">{r.date}</bdi>,
                  r.sabaq || "—",
                  r.sabqi || "—",
                  r.manzil || "—",
                  <span key="q" className={"badge " + (r.quality === "weak" ? "no" : "yes")}>{t(r.quality)}</span>,
                  r.note || "—",
                  ...(isAdmin
                    ? [
                        <button
                          key="x"
                          className="btn danger"
                          onClick={() => window.confirm(t("confirmDelete")) && run(() => hifzService.remove(r.id))}
                        >
                          {t("delete")}
                        </button>,
                      ]
                    : []),
                ],
              }))}
            />
          )}
        </>
      )}
    </div>
  );
}
