"use client";
import { useState } from "react";
import { useLang } from "./LangProvider";
import { useUser } from "./Shell";
import { Table, Loading, ErrorBox } from "./ui";
import PrintSheet from "./PrintSheet";
import { useService } from "@/hooks/mydone.js";
import { classService, paymentService } from "@/services/apiservice";
import { money, thisMonth } from "@/lib/dates";

// Fees (kind="fee") aur Salary (kind="salary") dono isi se chalte hain
export default function Payments({ kind }) {
  const { t } = useLang();
  const user = useUser();
  const isFee = kind === "fee";

  const [month, setMonth] = useState(thisMonth);
  const [classId, setClassId] = useState("");
  const [onlyPending, setOnlyPending] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  const classes = useService(async () => (isFee ? classService.list() : null));
  const { data, error, reload } = useService(
    () => paymentService.list({ kind, month, ...(classId && { classId }) }),
    `${month}|${classId}`
  );

  // purane mahine ka data naye mahine mein na dikhe
  const ready = data && data.month === month;

  async function run(row, action) {
    setBusy(row.personId);
    setActionError("");
    try {
      await action();
      await reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy("");
    }
  }

  const pay = (row) => run(row, () => paymentService.create({ kind, month, personId: row.personId }));
  const undo = (row) => {
    if (window.confirm(`${t("undo")}: ${row.name}?`)) run(row, () => paymentService.remove(row.paymentId));
  };

  const rows = ready ? data.rows.filter((r) => !onlyPending || !r.paymentId) : [];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t(isFee ? "fees" : "salaries")}</h2>

      <div className="row">
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label={t("month")} />
        {isFee && (
          <select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label={t("class")}>
            <option value="">{t("allClasses")}</option>
            {classes.data?.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        <label className="check">
          <input type="checkbox" checked={onlyPending} onChange={(e) => setOnlyPending(e.target.checked)} />
          {t("onlyPending")}
        </label>
      </div>

      <ErrorBox code={actionError || error} />

      {!ready ? (
        !error && <Loading />
      ) : (
        <>
          <div className="stats">
            <div className="card"><b dir="ltr">{money(data.total)}</b>{t("total")}</div>
            <div className="card"><b dir="ltr">{money(data.collected)}</b>{t(isFee ? "collected" : "paidAmount")}</div>
            <div className="card danger-card"><b dir="ltr">{money(data.pending)}</b>{t("pending")}</div>
          </div>

          <Table
            heads={["name", "details", "amount", "status", "actions"]}
            rows={rows.map((r) => ({
              key: r.personId,
              cells: [
                r.name,
                <bdi key="d">{r.detail}</bdi>,
                <bdi key="a" dir="ltr">{money(r.amount)}</bdi>,
                <span key="s" className={"badge " + (r.paymentId ? "yes" : "no")}>
                  {t(r.paymentId ? "paid" : "unpaid")}
                </span>,
                r.paymentId ? (
                  <div className="row" key="x">
                    <button className="btn ghost" onClick={() => setReceipt(r)}>{t("receipt")}</button>
                    <button className="btn danger" disabled={busy === r.personId} onClick={() => undo(r)}>{t("undo")}</button>
                  </div>
                ) : (
                  <button key="x" className="btn" disabled={busy === r.personId || !r.amount} onClick={() => pay(r)}>
                    {t(isFee ? "receive" : "pay")}
                  </button>
                ),
              ],
            }))}
          />
        </>
      )}

      {receipt && (
        <PrintSheet onClose={() => setReceipt(null)}>
          <h2><bdi>{user.madrasaName}</bdi></h2>
          <h3>{t("receipt")} — {t(isFee ? "fees" : "salaries")}</h3>
          <dl className="details">
            <dt>{t("name")}</dt><dd><bdi>{receipt.name}</bdi></dd>
            <dt>{t("details")}</dt><dd><bdi>{receipt.detail}</bdi></dd>
            <dt>{t("month")}</dt><dd dir="ltr">{month}</dd>
            <dt>{t("amount")}</dt><dd dir="ltr">{money(receipt.amount)}</dd>
            <dt>{t("date")}</dt><dd dir="ltr">{new Date(receipt.paidOn).toLocaleDateString("en-GB")}</dd>
          </dl>
          <p className="sign">{t("signature")}: ______________</p>
        </PrintSheet>
      )}
    </div>
  );
}
