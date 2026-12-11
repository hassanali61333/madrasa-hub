
"use client";

import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { api, useData } from "@/components/client";
import { Table, Badge, Loading, ErrorBox } from "@/components/ui";

export default function SuperAdmin() {
  const { t } = useLang();
  const { data, error, reload } = useData("/api/madrasas");
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState("");

  if (!data) return <Loading error={error} />;

  const all = data.madrasas || [];
  const q = search.trim().toLowerCase();

  const shown = all.filter((m) =>
    [m.name, m.adminName, m.email, m.phone].some((v) =>
      String(v || "").toLowerCase().includes(q)
    )
  );

  async function toggle(m) {
    if (
      m.enabled &&
      !window.confirm(`${t("confirmDisable")} (${m.name})`)
    ) {
      return;
    }

    try {
      await api(`/api/madrasas/${m.id}`, "PATCH", {
        enabled: !m.enabled,
      });

      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-6">

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        <div className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            {t("madrasas")}
          </p>
          <b className="mt-2 block text-3xl font-bold text-emerald-700">
            {all.length}
          </b>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            {t("enabled")}
          </p>
          <b className="mt-2 block text-3xl font-bold text-green-600">
            {all.filter((m) => m.enabled).length}
          </b>
        </div>

        <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            {t("disabled")}
          </p>
          <b className="mt-2 block text-3xl font-bold text-red-600">
            {all.filter((m) => !m.enabled).length}
          </b>
        </div>

      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          placeholder={t("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          dir="auto"
        />
      </div>

      <ErrorBox code={actionError} />

      {/* Madrasa Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table
          heads={[
            "madrasaName",
            "admin",
            "phone",
            "email",
            "status",
            "actions",
          ]}
          rows={shown.map((m) => ({
            key: m.id,
            cells: [
              <bdi key="name" className="font-semibold text-emerald-800">
                {m.name}
              </bdi>,

              m.adminName,

              <bdi key="phone" dir="ltr">
                {m.phone}
              </bdi>,

              m.email,

              <Badge key="status" on={m.enabled} />,

              <button
                key="action"
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                  m.enabled
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
                onClick={() => toggle(m)}
              >
                {t(m.enabled ? "disable" : "enable")}
              </button>,
            ],
          }))}
        />
      </div>

    </div>
  );
}
