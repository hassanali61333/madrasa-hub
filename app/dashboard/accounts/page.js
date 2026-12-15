"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { Table, Loading, ErrorBox } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import { accountService } from "@/services/apiservice";
import { money, thisMonth, today } from "@/lib/dates";

const blank = () => ({ type: "donation", fund: "general", title: "", amount: "", date: today() });

export default function Accounts() {
  const { t } = useLang();
  const [month, setMonth] = useState(thisMonth);
  const [form, setForm] = useState(blank);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, error, reload } = useService(() => accountService.list({ month }), month);

  const ready = data && data.month === month;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function run(action) {
    setBusy(true);
    setActionError("");
    try {
      await action();
      await reload();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function add(e) {
    e.preventDefault();
    run(async () => {
      await accountService.create(form);
      setForm({ ...blank(), type: form.type, fund: form.fund });
    });
  }

  function remove(row) {
    if (window.confirm(`${t("confirmDelete")} (${row.title})`)) run(() => accountService.remove(row.id));
  }

  const cards = ["fees", "donations", "salaries", "expenses", "balance", "zakatBalance"];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("accounts")}</h2>
      <div className="row">
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label={t("month")} />
      </div>

      {ready && (
        <div className="stats">
          {cards.map((key) => (
            <div className="card" key={key}>
              <b dir="ltr">{money(data.summary[key])}</b>
              {t(key)}
            </div>
          ))}
        </div>
      )}

      <form className="card form" onSubmit={add}>
        <label>
          <span>{t("type")}</span>
          <select value={form.type} onChange={set("type")}>
            <option value="donation">{t("donation")}</option>
            <option value="expense">{t("expense")}</option>
          </select>
        </label>
        <label>
          <span>{t("fund")}</span>
          <select value={form.fund} onChange={set("fund")}>
            <option value="general">{t("general")}</option>
            <option value="zakat">{t("zakat")}</option>
          </select>
        </label>
        <label>
          <span>{t("titleField")}</span>
          <input value={form.title} onChange={set("title")} required maxLength={120} dir="auto" />
        </label>
        <label>
          <span>{t("amount")}</span>
          <input type="number" min="1" value={form.amount} onChange={set("amount")} required dir="ltr" />
        </label>
        <label>
          <span>{t("date")}</span>
          <input type="date" max={today()} value={form.date} onChange={set("date")} required />
        </label>
        <div className="row">
          <button className="btn" disabled={busy}>{t("save")}</button>
        </div>
      </form>

      <ErrorBox code={actionError || error} />

      {!ready ? (
        !error && <Loading />
      ) : (
        <Table
          heads={["date", "type", "fund", "titleField", "amount", "actions"]}
          rows={data.entries.map((r) => ({
            key: r.id,
            cells: [
              <bdi key="d" dir="ltr">{r.date}</bdi>,
              <span key="t" className={"badge " + (r.type === "donation" ? "yes" : "no")}>{t(r.type)}</span>,
              t(r.fund),
              r.title,
              <bdi key="a" dir="ltr">{money(r.amount)}</bdi>,
              <button key="x" className="btn danger" onClick={() => remove(r)}>{t("delete")}</button>,
            ],
          }))}
        />
      )}
    </div>
  );
}
