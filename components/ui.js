"use client";
import { useState } from "react";
import { useLang } from "./LangProvider";

export function ErrorBox({ code }) {
  const { t } = useLang();
  if (!code) return null;
  const key = "err_" + code;
  const text = t(key);
  // translation na ho to asal message dikhao
  return <p className="error" role="alert">{text === key ? code : text}</p>;
}

export function Form({ fields, initial = {}, submitLabel, onSubmit, onCancel }) {
  const { t } = useLang();
  const blank = () => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ""]));
  const [values, setValues] = useState(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit(values);
      setValues(blank());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form">
      {fields.map((f) => {
        const props = {
          value: values[f.name],
          required: !f.optional,
          onChange: (e) => setValues({ ...values, [f.name]: e.target.value }),
        };
        return (
          <label key={f.name}>
            <span>{t(f.label)}</span>
            {f.options ? (
              <select {...props}>
                <option value="">{t("selectClass")}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input {...props} type={f.type || "text"} dir={f.ltr ? "ltr" : "auto"} minLength={f.min} />
            )}
          </label>
        );
      })}
      <ErrorBox code={error} />
      <div className="row">
        <button className="btn" disabled={busy}>{t(submitLabel)}</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>{t("cancel")}</button>}
      </div>
    </form>
  );
}

export function Table({ heads, rows }) {
  const { t } = useLang();
  if (!rows.length) return <p className="muted">{t("empty")}</p>;
  return (
    <div className="scroll">
      <table>
        <thead><tr className="text-orange-500">{heads.map((h) => <th key={h}>{t(h)}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>{r.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Badge({ on }) {
  const { t } = useLang();
  return <span className={"badge " + (on ? "yes" : "no")}>{t(on ? "enabled" : "disabled")}</span>;
}

export function Loading({ error }) {
  const { t } = useLang();
  return error ? <ErrorBox code={error} /> : <p className="muted">{t("loading")}</p>;
}
