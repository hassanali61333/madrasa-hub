"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Table, Loading, ErrorBox } from "@/components/ui";
import PrintSheet from "@/components/PrintSheet";
import { useService } from "@/hooks/mydone.js";
import { classService, resultService } from "@/services/apiservice";

const grade = (percent) =>
  percent >= 80 ? "gradeA" : percent >= 60 ? "gradeB" : percent >= 40 ? "gradeC" : "fail";

export default function Results() {
  const { t } = useLang();
  const user = useUser();
  const [filter, setFilter] = useState({ classId: "", exam: "", subject: "", total: "100" });
  const [sheet, setSheet] = useState(null); // { classId, exam, subject, total, students }
  const [card, setCard] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const classes = useService(() => classService.list());

  if (!classes.data) return <Loading error={classes.error} />;

  // filter badle to purani sheet band, warna ghalat exam mein save ho sakta hai
  const set = (key) => (e) => {
    setFilter({ ...filter, [key]: e.target.value });
    setSheet(null);
    setMessage("");
  };

  async function run(action) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function open(e) {
    e.preventDefault();
    run(async () => {
      const data = await resultService.list(filter);
      setSheet({ ...filter, total: String(data.total ?? filter.total), students: data.students });
    });
  }

  function mark(studentId, obtained) {
    setSheet({ ...sheet, students: sheet.students.map((s) => (s.id === studentId ? { ...s, obtained } : s)) });
  }

  function save() {
    run(async () => {
      const { students, ...info } = sheet;
      await resultService.create({ ...info, marks: students.map((s) => ({ studentId: s.id, obtained: s.obtained })) });
      setMessage("saved");
    });
  }

  const showCard = (studentId) => run(async () => setCard(await resultService.card({ studentId })));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("results")}</h2>

      <form className="card form" onSubmit={open}>
        <label>
          <span>{t("class")}</span>
          <select value={filter.classId} onChange={set("classId")} required>
            <option value="">{t("selectClass")}</option>
            {classes.data.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>
          <span>{t("exam")}</span>
          <input value={filter.exam} onChange={set("exam")} required maxLength={60} dir="auto" />
        </label>
        <label>
          <span>{t("subject")}</span>
          <input value={filter.subject} onChange={set("subject")} required maxLength={60} dir="auto" />
        </label>
        <label>
          <span>{t("totalMarks")}</span>
          <input type="number" min="1" max="1000" value={filter.total} onChange={set("total")} required dir="ltr" />
        </label>
        <div className="row">
          <button className="btn" disabled={busy}>{t("openSheet")}</button>
        </div>
      </form>

      <ErrorBox code={error} />
      {message && <p className="success">{t(message)}</p>}

      {sheet && (
        <>
          <p className="muted">
            {t("totalMarks")}: <bdi dir="ltr">{sheet.total}</bdi>
          </p>
          <Table
            heads={["rollNo", "name", "obtained", "resultCard"]}
            rows={sheet.students.map((s) => ({
              key: s.id,
              cells: [
                s.rollNo,
                s.name,
                <input
                  key="m"
                  className="marks"
                  type="number"
                  min="0"
                  max={sheet.total}
                  value={s.obtained}
                  onChange={(e) => mark(s.id, e.target.value)}
                  aria-label={`${t("obtained")} ${s.name}`}
                  dir="ltr"
                />,
                <button key="c" className="btn ghost" onClick={() => showCard(s.id)}>{t("view")}</button>,
              ],
            }))}
          />
          {sheet.students.length > 0 && (
            <button className="btn" onClick={save} disabled={busy}>{t("save")}</button>
          )}
        </>
      )}

      {card && (
        <PrintSheet onClose={() => setCard(null)}>
          <h2><bdi>{user.madrasaName}</bdi></h2>
          <h3>{t("resultCard")}</h3>
          <dl className="details">
            <dt>{t("studentName")}</dt><dd><bdi>{card.student.name}</bdi></dd>
            <dt>{t("fatherName")}</dt><dd><bdi>{card.student.fatherName}</bdi></dd>
            <dt>{t("class")}</dt><dd><bdi>{card.student.className}</bdi></dd>
            <dt>{t("rollNo")}</dt><dd>{card.student.rollNo}</dd>
          </dl>
          {card.exams.length === 0 && <p className="muted">{t("empty")}</p>}
          {card.exams.map((exam) => {
            const total = exam.subjects.reduce((n, s) => n + s.total, 0);
            const obtained = exam.subjects.reduce((n, s) => n + s.obtained, 0);
            const percent = Math.round((obtained / total) * 100);
            return (
              <div key={exam.name}>
                <h3><bdi>{exam.name}</bdi></h3>
                <table>
                  <thead><tr><th>{t("subject")}</th><th>{t("totalMarks")}</th><th>{t("obtained")}</th></tr></thead>
                  <tbody>
                    {exam.subjects.map((s) => (
                      <tr key={s.subject}><td><bdi>{s.subject}</bdi></td><td>{s.total}</td><td>{s.obtained}</td></tr>
                    ))}
                    <tr><th>{t("total")}</th><th>{total}</th><th>{obtained}</th></tr>
                  </tbody>
                </table>
                <p><bdi dir="ltr">{percent}%</bdi> — {t(grade(percent))}</p>
              </div>
            );
          })}
        </PrintSheet>
      )}
    </div>
  );
}
