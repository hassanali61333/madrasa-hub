"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Form, Loading, ErrorBox } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import { noticeService } from "@/services/apiservice";

export default function Notices() {
  const { t } = useLang();
  const isAdmin = useUser().role === "admin";
  const { data, error, reload } = useService(() => noticeService.list());
  const [actionError, setActionError] = useState("");

  if (!data) return <Loading error={error} />;

  async function add(values) {
    await noticeService.create(values); // error Form dikhata hai
    await reload();
  }

  async function remove(n) {
    if (!window.confirm(`${t("confirmDelete")} (${n.title})`)) return;
    try {
      await noticeService.remove(n.id);
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("notices")}</h2>
      {isAdmin && (
        <div className="card">
          <Form
            fields={[
              { name: "title", label: "noticeTitle" },
              { name: "message", label: "message" },
            ]}
            submitLabel="save"
            onSubmit={add}
          />
        </div>
      )}
      <ErrorBox code={actionError || error} />
      {data.notices.length === 0 && <p className="muted">{t("empty")}</p>}
      {data.notices.map((n) => (
        <div className="card banner" key={n.id}>
          <h3><bdi>{n.title}</bdi></h3>
          <p dir="auto">{n.message}</p>
          <div className="row between">
            <small className="muted" dir="ltr">{new Date(n.createdAt).toLocaleDateString("en-GB")}</small>
            {isAdmin && <button className="btn danger" onClick={() => remove(n)}>{t("delete")}</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
