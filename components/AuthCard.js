"use client";
import Link from "next/link";
import Image from "next/image";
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
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-100 px-4 py-20">
      {/* Orange circles */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-400/30 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-300/40 blur-3xl" />

      {/* Language toggle */}
      <div className="absolute end-4 top-4 z-20 [&_.lang]:border-orange-500 [&_.lang_button]:text-orange-700 [&_.lang_button.on]:bg-orange-700 [&_.lang_button.on]:text-white">

        <button
          onClick={() => (window.location.href = "/chat")}
          className="rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700"
        >
          Chat with Assistant
        </button>
        <LangToggle />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-2xl shadow-orange-500/20">
        <div className="h-2 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-400" />

        <div className="p-6 sm:p-8">
          {/* Brand */}
          <div className="mb-6 text-center">
            <Image
              src="/logo.jpeg"
              alt={t("appName")}
              width={96}
              height={96}
              priority
              className="mx-auto mb-3 rounded-full border-4 border-orange-500 object-cover shadow-lg shadow-orange-500/30"
            />
            <h1 className="m-0 text-2xl font-extrabold text-orange-700">{t("appName")}</h1>
            <p className="mt-1 text-sm text-gray-500">{t("tagline")}</p>
          </div>

          {/* Form */}
          <div className="[&_.btn]:w-full [&_.btn]:rounded-xl [&_.btn]:border-0 [&_.btn]:bg-gradient-to-r [&_.btn]:from-orange-700 [&_.btn]:to-orange-600 [&_.btn]:py-2.5 [&_.btn]:font-bold [&_.btn]:shadow-lg [&_.btn]:shadow-orange-500/40 [&_.btn:hover]:brightness-110 [&_.form]:grid-cols-1 [&_input:focus]:border-orange-500 [&_input:focus]:outline-none [&_input:focus]:ring-4 [&_input:focus]:ring-orange-500/20 [&_input]:rounded-xl [&_input]:border-orange-200 [&_input]:bg-orange-50/40 [&_label]:font-medium [&_label]:text-gray-700">
            <Form
              fields={fields}
              submitLabel={isLogin ? "login" : "register"}
              onSubmit={submit}
            />
          </div>

          {/* No register button on the login page */}
          {!isLogin && (
            <div className="mt-5 text-center text-sm">
              <Link href="/login" className="font-semibold text-orange-700 underline-offset-4 hover:underline">
                {t("haveAccount")}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom note */}
      <p className="relative z-10 mt-6 text-center text-xs text-orange-900/60">
        © {new Date().getFullYear()} {t("appName")} — All rights reserved
      </p>
    </div>
  );
}