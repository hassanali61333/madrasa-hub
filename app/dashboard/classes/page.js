
"use client";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { api, useData } from "@/components/client";
import { Form, Table, Loading, ErrorBox } from "@/components/ui";

export default function Classes() {
  const { t } = useLang();
  const isAdmin = useUser().role === "admin";

  const { data, error, reload } = useData("/api/classes");

  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionError, setActionError] = useState("");

  if (!data) return <Loading error={error} />;

  function openAdd() {
    setEditing(null);
    setShowModal(true);
  }

  function openEdit(c) {
    setEditing(c);
    setShowModal(true);
  }

  async function save(values) {
    try {
      await api(
        editing ? `/api/classes/${editing.id}` : "/api/classes",
        editing ? "PATCH" : "POST",
        values
      );

      setShowModal(false);
      setEditing(null);
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
      throw e;
    }
  }

  async function remove(c) {
    if (!window.confirm(`${t("confirmDelete")} (${c.name})`)) return;

    try {
      await api(`/api/classes/${c.id}`, "DELETE");
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      {isAdmin && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{t("className")}</h2>

          <button className="btn" onClick={openAdd}>
            + {t("addClass")}
          </button>
        </div>
      )}

      <ErrorBox code={actionError} />

      {/* Classes Table */}
      <Table
        heads={["className", "teacherName", "students", "actions"]}
        rows={data.classes.map((c) => ({
          key: c.id,
          cells: [
            c.name,
            c.teacherName,
            c.students,
            <div className="row" key="a">
              <Link
                className="btn"
                href={`/dashboard/classes/${c.id}`}
              >
                {t("view")}
              </Link>

              {isAdmin && (
                <button
                  className="btn ghost"
                  onClick={() => openEdit(c)}
                >
                  {t("edit")}
                </button>
              )}

              {isAdmin && (
                <button
                  className="btn danger"
                  onClick={() => remove(c)}
                >
                  {t("delete")}
                </button>
              )}
            </div>,
          ],
        }))}
      />

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
              setEditing(null);
            }
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">

            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-4">
              <h3 className="text-xl font-bold">
                {t(editing ? "edit" : "addClass")}
              </h3>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditing(null);
                }}
                className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-red-600"
              >
                &times;
              </button>
            </div>

            {/* Form */}
            <Form
              key={editing?.id || "new"}
              initial={editing || {}}
              submitLabel="save"
              onSubmit={save}
              onCancel={() => {
                setShowModal(false);
                setEditing(null);
              }}
              fields={[
                { name: "name", label: "className" },
                { name: "teacherName", label: "teacherName" },
              ]}
            />

          </div>
        </div>
      )}
    </div>
  );
}
