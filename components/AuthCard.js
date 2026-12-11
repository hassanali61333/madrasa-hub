"use client";
import Link from "next/link";
import { useLang, LangToggle } from "./LangProvider";
import { Form } from "./ui";
import { api } from "./client";

export default function AuthCard({ mode }) {
  const { t } = useLang();
  const isLogin = mode === "login";

  const fields = isLogin
    ? [
        { name: "email", label: "email", type: "email", ltr: true },
        { name: "password", label: "password", type: "password", ltr: true },
      ]
    : [
        { name: "madrasaName", label: "madrasaName" },
        { name: "name", label: "yourName" },
        { name: "phone", label: "phone", type: "tel", ltr: true },
        { name: "email", label: "email", type: "email", ltr: true },
        { name: "password", label: "password", type: "password", min: 8, ltr: true },
        { name: "confirmPassword", label: "confirmPassword", type: "password", min: 8, ltr: true },
      ];

  async function submit(values) {
    if (!isLogin && values.password !== values.confirmPassword)
      throw new Error("passwordMismatch");
    const { role } = await api(`/api/auth/${mode}`, "POST", values);
    window.location.href = role === "superadmin" ? "/superadmin" : "/dashboard";
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-900 via-teal-900 to-green-950 px-4 py-10">
      {/* Decorative blurred circles */}
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/30 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="absolute top-1/2 left-1/3 h-40 w-40 rounded-full bg-green-300/10 blur-2xl" />

      {/* Lang toggle top-right */}
      <div className="absolute top-4 right-4 z-20 rounded-full bg-white/10 backdrop-blur-md p-1 border border-white/20">
        <LangToggle />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-emerald-950/50">
        {/* Brand */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-3xl shadow-lg shadow-emerald-500/40">
            🕌
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow">
            {t("appName")}
          </h1>
          <p className="mt-1 text-sm text-emerald-100/80">{t("tagline")}</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-black/20 p-1 text-sm font-semibold">
          <Link
            href="/login"
            className={`rounded-lg py-2 text-center transition ${
              isLogin
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow"
                : "text-emerald-100/70 hover:text-white"
            }`}
          >
            {t("login")}
          </Link>
          <Link
            href="/register"
            className={`rounded-lg py-2 text-center transition ${
              !isLogin
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow"
                : "text-emerald-100/70 hover:text-white"
            }`}
          >
            {t("register")}
          </Link>
        </div>

        {/* Form */}
        <div className="text-white [&_input]:rounded-xl [&_input]:border-white/20 [&_input]:bg-white/10 [&_input]:text-white [&_input]:placeholder-white/40 [&_input]:backdrop-blur [&_input:focus]:border-emerald-400 [&_input:focus]:ring-emerald-400/40 [&_label]:text-emerald-50/90 [&_button]:rounded-xl [&_button]:bg-gradient-to-r [&_button]:from-emerald-500 [&_button]:to-teal-500 [&_button]:font-bold [&_button]:text-white [&_button]:shadow-lg [&_button]:shadow-emerald-500/40 [&_button:hover]:brightness-110">
          <Form
            fields={fields}
            submitLabel={isLogin ? "login" : "register"}
            onSubmit={submit}
          />
        </div>

        {/* Footer link */}
        <div className="mt-5 text-center text-sm text-emerald-100/80">
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-semibold text-emerald-300 hover:text-emerald-200 hover:underline underline-offset-4"
          >
            {t(isLogin ? "noAccount" : "haveAccount")}
          </Link>
        </div>
      </div>

      {/* Bottom note */}
      <p className="absolute bottom-3 text-xs text-emerald-100/50">
        © {new Date().getFullYear()} {t("appName")} — All rights reserved
      </p>
    </div>
  );
}