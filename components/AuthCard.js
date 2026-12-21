"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang, LangToggle } from "./LangProvider";
import { Form } from "./ui";
import { api } from "./client";

const css = `
@keyframes auth-rise {
  from {
    opacity: 0;
    transform: translateY(28px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes auth-float {
  50% {
    transform: translateY(-14px);
  }
}

@keyframes auth-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes auth-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(249,115,22,.35);
  }
  100% {
    box-shadow: 0 0 0 18px rgba(249,115,22,0);
  }
}

.auth-rise {
  animation: auth-rise .8s cubic-bezier(.2,.7,.2,1) both;
}

.auth-float {
  animation: auth-float 6s ease-in-out infinite;
}

.auth-spin {
  animation: auth-spin 40s linear infinite;
}

.auth-pulse {
  animation: auth-pulse 2.4s infinite;
}

@media (prefers-reduced-motion: reduce) {
  .auth-rise,
  .auth-float,
  .auth-spin,
  .auth-pulse {
    animation: none;
  }
}
`;

export default function AuthCard({ mode }) {
  const { t } = useLang();

  const isLogin = mode === "login";

  // Login and Register Fields
  const fields = isLogin
    ? [
        {
          name: "email",
          label: "email",
          type: "email",
          ltr: true,
        },
        {
          name: "password",
          label: "password",
          type: "password",
          ltr: true,
        },
      ]
    : [
        {
          name: "madrasaName",
          label: "madrasaName",
        },
        {
          name: "name",
          label: "yourName",
        },
        {
          name: "phone",
          label: "phone",
          type: "tel",
          ltr: true,
        },
        {
          name: "email",
          label: "email",
          type: "email",
          ltr: true,
        },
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

  // Submit Login or Register
  async function submit(values) {
    if (!isLogin && values.password !== values.confirmPassword) {
      throw new Error("passwordMismatch");
    }

    const { role } = await api(
      `/api/auth/${mode}`,
      "POST",
      values
    );

    window.location.href =
      role === "superadmin" ? "/superadmin" : "/dashboard";
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-100 px-4 py-24">

      <style>{css}</style>

      {/* Background Decorations */}
      <div className="auth-spin pointer-events-none absolute -end-40 -top-40 h-[32rem] w-[32rem] rounded-full border-2 border-dashed border-orange-300/40" />

      <div className="auth-float pointer-events-none absolute -bottom-10 start-[8%] h-20 w-20 rounded-full bg-orange-200/40" />

      {/* Top Buttons */}
      <div className="absolute end-4 top-4 z-20 flex flex-wrap items-center gap-3">

        <Link
          href="/chat"
          className="rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-700"
        >
          🤖 Chat with Assistant
        </Link>

        <LangToggle />

      </div>

      {/* Main Card */}
      <section className="auth-rise relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-2xl shadow-orange-900/10 md:grid-cols-2">

        {/* Left Branding Panel */}
        <div className="relative hidden min-h-[550px] overflow-hidden bg-gradient-to-br from-amber-400 via-orange-500 to-orange-700 md:block">

          <div className="absolute -start-32 -top-32 h-80 w-80 rounded-full bg-white/10" />

          <div className="absolute -bottom-32 -end-32 h-96 w-96 rounded-full border-2 border-dashed border-white/30" />

          <div className="auth-float absolute start-10 top-10 h-6 w-6 rounded-full bg-white/50" />

          <div className="relative z-10 flex h-full flex-col justify-center px-10 py-12 text-white">

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur-sm">
              🎓
            </div>

            <h2 className="text-4xl font-extrabold leading-tight">
              {t("appName")}
            </h2>

            <p className="mt-4 text-lg font-medium leading-relaxed text-orange-50">
              {t("tagline")}
            </p>

            <div className="mt-10 space-y-4 text-sm text-white/90">

              <div className="flex items-center gap-3">
                <span>✓</span>
                <span>Easy Madrassa Management</span>
              </div>

              <div className="flex items-center gap-3">
                <span>✓</span>
                <span>Student Management</span>
              </div>

              <div className="flex items-center gap-3">
                <span>✓</span>
                <span>AI Chat Assistant</span>
              </div>

            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10">

          {/* Logo */}
          <div className="mb-6 text-center">

            <Image
              src="/logo.jpeg"
              alt={t("appName")}
              width={96}
              height={96}
              priority
              className="auth-pulse mx-auto h-24 w-24 rounded-full border-4 border-orange-500 object-cover shadow-lg shadow-orange-500/30"
            />

            <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
              {isLogin ? "Welcome Back!" : "Create Account"}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {isLogin
                ? "Login to manage your Madrassa"
                : "Register your Madrassa to get started"}
            </p>

          </div>

          {/* Login / Register Form */}
          <div
            className="
              [&_.btn]:w-full
              [&_.btn]:rounded-full
              [&_.btn]:border-0
              [&_.btn]:bg-gradient-to-r
              [&_.btn]:from-orange-600
              [&_.btn]:to-amber-500
              [&_.btn]:py-3
              [&_.btn]:font-bold
              [&_.btn]:text-white
              [&_.btn]:shadow-lg
              [&_.btn]:shadow-orange-500/30
              [&_.btn]:transition
              [&_.btn:hover]:-translate-y-0.5
              [&_.btn:hover]:shadow-xl
              [&_.form]:grid-cols-1
              [&_input]:rounded-full
              [&_input]:border
              [&_input]:border-orange-200
              [&_input]:bg-orange-50
              [&_input]:px-5
              [&_input]:py-3
              [&_input:focus]:border-orange-500
              [&_input:focus]:bg-white
              [&_input:focus]:outline-none
              [&_input:focus]:ring-4
              [&_input:focus]:ring-orange-500/20
              [&_label]:text-sm
              [&_label]:font-medium
              [&_label]:text-gray-600
            "
          >
            <Form
              fields={fields}
              submitLabel={isLogin ? "login" : "register"}
              onSubmit={submit}
            />
          </div>

          {/* Login / Register Navigation */}
          <div className="mt-6 text-center text-sm">

            {isLogin ? (
              <p className="text-gray-600">

                Don't have an account?{" "}

                <Link
                  href="/register"
                  className="font-bold text-orange-600 underline-offset-4 transition hover:text-orange-700 hover:underline"
                >
                  Register Now
                </Link>

              </p>
            ) : (
              <p className="text-gray-600">

                Already have an account?{" "}

                <Link
                  href="/login"
                  className="font-bold text-orange-600 underline-offset-4 transition hover:text-orange-700 hover:underline"
                >
                  Login Now
                </Link>

              </p>
            )}

          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} {t("appName")}.
            All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
}