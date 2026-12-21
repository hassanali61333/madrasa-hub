"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang, LangToggle } from "./LangProvider";
import { Form } from "./ui";
import { api } from "./client";

const css = `
@keyframes auth-rise{from{opacity:0;transform:translateY(28px)}}
@keyframes auth-float{50%{transform:translateY(-14px)}}
@keyframes auth-spin{to{transform:rotate(360deg)}}
@keyframes auth-pulse{0%{box-shadow:0 0 0 0 rgba(249,115,22,.35)}100%{box-shadow:0 0 0 18px rgba(249,115,22,0)}}
.auth-rise{animation:auth-rise .8s cubic-bezier(.2,.7,.2,1) both}
.auth-float{animation:auth-float 6s ease-in-out infinite}
.auth-spin{animation:auth-spin 40s linear infinite}
.auth-pulse{animation:auth-pulse 2.4s infinite}
@media (prefers-reduced-motion:reduce){.auth-rise,.auth-float,.auth-spin,.auth-pulse{animation:none}}
`;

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
        {
          name: "password",
          label: "password",
          type: "password",
          min: 8,
          ltr: true,
        },
        {
          name: "confirmPassword",
          label: "confirmPassword",
          type: "password",
          min: 8,
          ltr: true,
        },
      ];

  async function submit(values) {
    if (!isLogin && values.password !== values.confirmPassword) {
      throw new Error("passwordMismatch");
    }

    const { role } = await api(`/api/auth/${mode}`, "POST", values);

    window.location.href =
      role === "superadmin" ? "/superadmin" : "/dashboard";
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[rgb(255,255,255)] via-orange-500 to-rose-500 px-4 py-24">
      <style>{css}</style>

      {/* Background decoration */}
      <div className="auth-spin pointer-events-none absolute -end-40 -top-40 h-[32rem] w-[32rem] rounded-full border-2 border-dashed border-white/30" />

      <div className="auth-float pointer-events-none absolute -bottom-10 start-[8%] h-16 w-16 rounded-full bg-white/20" />

      {/* Top bar: chat + language */}
      <div className="absolute end-4 top-4 z-20 flex items-center gap-3 [&_.lang]:border-white [&_.lang_button]:text-white [&_.lang_button.on]:bg-white [&_.lang_button.on]:text-orange-700">
        <button
          type="button"
          onClick={() => (window.location.href = "/chat")}
          className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-orange-700 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          Chat with Assistant
        </button>

        <LangToggle />
      </div>

      {/* Card */}
      <div className="auth-rise relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/30 md:grid-cols-2">

        {/* Left: curved brand panel */}
        <div className="relative hidden overflow-hidden bg-white md:block">
          <div className="absolute -start-[75%] top-1/2 aspect-square w-[170%] -translate-y-1/2 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700" />

          <div className="auth-float absolute start-8 top-8 h-5 w-5 rounded-full bg-white/60" />

          <div className="auth-float absolute bottom-10 start-24 h-3 w-3 rounded-full bg-white/50" />

          <div className="relative z-10 flex h-full flex-col justify-center p-10 text-white">
            <div className="max-w-[17rem]">
              <h2 className="m-0 text-4xl font-extrabold leading-tight drop-shadow-sm">
                {t("appName")}
              </h2>

              <p className="mt-3 text-xl font-medium leading-snug">
                {t("tagline")}
              </p>
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-12">

          {/* Logo */}
          <div className="mb-6 text-center">
            <Image
              src="/logo.jpeg"
              alt={t("appName")}
              width={96}
              height={96}
              priority
              className="auth-pulse mx-auto rounded-full border-4 border-orange-500 object-cover shadow-lg shadow-orange-500/30"
            />

            <h1 className="m-0 mt-3 text-2xl font-extrabold text-orange-700 md:hidden">
              {t("appName")}
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:hidden">
              {t("tagline")}
            </p>
          </div>

          {/* Form */}
          <div className="[&_.btn]:w-full [&_.btn]:rounded-full [&_.btn]:border-0 [&_.btn]:bg-gradient-to-r [&_.btn]:from-orange-600 [&_.btn]:to-amber-500 [&_.btn]:py-3 [&_.btn]:font-bold [&_.btn]:text-white [&_.btn]:shadow-lg [&_.btn]:shadow-orange-500/40 [&_.btn]:transition [&_.btn:hover]:-translate-y-0.5 [&_.btn:hover]:shadow-xl [&_.form]:grid-cols-1 [&_input]:rounded-full [&_input]:border [&_input]:border-orange-100 [&_input]:bg-orange-50 [&_input]:px-5 [&_input]:py-3 [&_input:focus]:border-orange-500 [&_input:focus]:bg-white [&_input:focus]:outline-none [&_input:focus]:ring-4 [&_input:focus]:ring-orange-500/20 [&_label]:text-sm [&_label]:font-medium [&_label]:text-gray-600">
            <Form
              fields={fields}
              submitLabel={isLogin ? "login" : "register"}
              onSubmit={submit}
            />
          </div>

          {/* Login / Register Links */}
          <div className="mt-5 text-center text-sm">
            {isLogin ? (
              <p className="text-gray-600">
                Don't have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-orange-700 underline-offset-4 hover:underline"
                >
                  Register Now
                </Link>
              </p>
            ) : (
              <Link
                href="/login"
                className="font-semibold text-orange-700 underline-offset-4 hover:underline"
              >
                {t("haveAccount")}
              </Link>
            )}
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-gray-500">
            &copy; {new Date().getFullYear()} {t("appName")} &mdash; All rights reserved
          </p>

        </div>
      </div>
    </div>
  );
}