"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Form, Loading, ErrorBox } from "@/components/ui";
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

  if (!data) {
    return <Loading error={error} />;
  }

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
      if (editing) {
        await classService.update(editing.id, values);
      } else {
        await classService.create(values);
      }

      closeModal();
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
      throw e;
    }
  }

  async function remove(c) {
    if (!window.confirm(`${t("confirmDelete")} (${c.name})`)) {
      return;
    }

    try {
      await classService.remove(c.id);
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-orange-500">
            {t("classes")}
          </h1>

          <p className="text-gray-500 mt-1">
            Manage all classes and teachers
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openAdd}
            className="rounded-xl bg-orange-500 px-5 py-3 font-medium text-white shadow-md transition hover:bg-orange-600"
          >
            + {t("addClass")}
          </button>
        )}
      </div>

      <ErrorBox code={actionError || error} />

      {/* Class Cards */}

      {data.classes.length === 0 ? (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-8 text-center text-gray-600">
          {t("needClass")}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.classes.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-4">
                <h3 className="text-xl font-bold text-orange-500">
                  {c.name}
                </h3>
              </div>

              <div className="space-y-2">
                <p className="text-gray-700">
                  <span className="font-semibold">
                    {t("teacherName")}:
                  </span>{" "}
                  {c.teacherName}
                </p>

                <p className="text-gray-500">
                  <span className="font-semibold">
                    {t("students")}:
                  </span>{" "}
                  {c.students}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/classes/${c.id}`}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-600"
                >
                  {t("view")}
                </Link>

                {isAdmin && (
                  <button
                    onClick={() => openEdit(c)}
                    className="rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-500 transition hover:bg-orange-50"
                  >
                    {t("edit")}
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => remove(c)}
                    className="rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50"
                  >
                    {t("delete")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-orange-100 pb-4">
              <h3 className="text-2xl font-bold text-orange-500">
                {t(editing ? "edit" : "addClass")}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <Form
              key={editing?.id || "new"}
              initial={editing || {}}
              submitLabel="save"
              onSubmit={save}
              onCancel={closeModal}
              fields={[
                {
                  name: "name",
                  label: "className",
                },
                {
                  name: "teacherName",
                  label: "teacherName",
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}