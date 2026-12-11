
"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { api, useData } from "@/components/client";
import { Form, Table, Badge, Loading, ErrorBox } from "@/components/ui";

export default function Users() {
  const { t } = useLang();
  const { data, error, reload } = useData("/api/users");
  const [actionError, setActionError] = useState("");
  const [showModal, setShowModal] = useState(false);

  if (!data) return <Loading error={error} />;

  async function toggle(u) {
    try {
      await api(`/api/users/${u.id}`, "PATCH", { enabled: !u.enabled });
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Teachers</h2>

        <button
          onClick={() => setShowModal(true)}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-white hover:bg-emerald-700 transition"
        >
          + Add Teacher
        </button>
      </div>

      {/* Error */}
      <ErrorBox code={actionError} />

      {/* Table */}
      <Table
        heads={["name", "phone", "email", "status", "actions"]}
        rows={data.users.map((u) => ({
          key: u.id,
          cells: [
            u.name,
            <bdi key="p" dir="ltr">{u.phone}</bdi>,
            u.email,
            <Badge key="b" on={u.enabled} />,
            <button
              key="a"
              className={"btn " + (u.enabled ? "danger" : "")}
              onClick={() => toggle(u)}
            >
              {t(u.enabled ? "disable" : "enable")}
            </button>,
          ],
        }))}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                Add Teacher
              </h3>

              <button
                onClick={() => setShowModal(false)}
                className="text-2xl text-gray-500 hover:text-red-500"
              >
                &times;
              </button>
            </div>

            <Form
              submitLabel="save"
              onSubmit={async (v) => {
                await api("/api/users", "POST", v);
                await reload();
                setShowModal(false);
              }}
              fields={[
                { name: "name", label: "name" },
                { name: "phone", label: "phone", type: "tel", ltr: true },
                { name: "email", label: "email", type: "email", ltr: true },
                { name: "password", label: "password", type: "password", min: 8, ltr: true },
                { name: "confirmPassword", label: "confirmPassword", type: "password", min: 8, ltr: true },
              ]}
            />

          </div>
        </div>
      )}

    </div>
  );
}
