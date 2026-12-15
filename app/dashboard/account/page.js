"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { Form } from "@/components/ui";
import { authService } from "@/services/apiservice";

export default function Account() {
  const { t } = useLang();
  const [done, setDone] = useState(false);

  async function submit(values) {
    setDone(false);
    await authService.changePassword(values);
    setDone(true);
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("changePassword")}</h2>
      <div className="card">
        <Form
          fields={[
            { name: "currentPassword", label: "currentPassword", type: "password", ltr: true },
            { name: "password", label: "newPassword", type: "password", min: 8, ltr: true },
            { name: "confirmPassword", label: "confirmPassword", type: "password", min: 8, ltr: true },
          ]}
          submitLabel="save"
          onSubmit={submit}
        />
      </div>
      {done && <p className="success">{t("saved")}</p>}
    </div>
  );
}
