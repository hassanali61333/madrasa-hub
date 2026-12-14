"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Form, Table, Loading, ErrorBox } from "@/components/ui";
import { classService } from "@/services/apiservice";

export default function Classes() {
  const { t } = useLang();
  const isAdmin = useUser().role === "admin";

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionError, setActionError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await classService.list());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!data) return <Loading error={error} />;

  function openAdd() {
    setEditing(null);
    setShowModal(true);
  }

  function openEdit(c) {
    setEditing(c);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditing(null);
  }

  async function save(values) {
    try {
      if (editing) await classService.update(editing.id, values);
      else await classService.create(values);

      closeModal();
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
      await classService.remove(c.id);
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

      <ErrorBox code={actionError || error} />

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
              <Link className="btn" href={`/dashboard/classes/${c.id}`}>
                {t("view")}
              </Link>

              {isAdmin && (
                <button className="btn ghost" onClick={() => openEdit(c)}>
                  {t("edit")}
                </button>
              )}

              {isAdmin && (
                <button className="btn danger" onClick={() => remove(c)}>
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
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-4">
              <h3 className="text-xl font-bold">
                {t(editing ? "edit" : "addClass")}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-red-600"
              >
                &times;
              </button>
            </div>

            <Form
              key={editing?.id || "new"}
              initial={editing || {}}
              submitLabel="save"
              onSubmit={save}
              onCancel={closeModal}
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