"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { useLang, LangToggle } from "./LangProvider";
import { api } from "./client";

const UserCtx = createContext(null);
export const useUser = () => useContext(UserCtx);

export default function Shell({ user, children }) {
  const { t } = useLang();
  const path = usePathname();
  const isSuper = user.role === "superadmin";
  const [open, setOpen] = useState(false); // mobile menu
  const links = isSuper
    ? [["/superadmin", "allMadrasas"]]
    : [
        ["/dashboard", "overview"],
        ["/dashboard/classes", "classes"],
        ["/dashboard/students", "students"],

        ...(user.role === "admin"
          ? [
              ["/dashboard/users", "teachers"],
              ["/dashboard/fees", "fees"],
              ["/dashboard/salaries", "salaries"],
              // ["/dashboard/accounts", "accounts"],
            ]
          : []),
        // ["/dashboard/hifz", "hifz"],
        // ["/dashboard/results", "results"],
        ["/dashboard/notices", "notices"],
        ["/dashboard/account", "changePassword"],
        ["/dashboard/admission", "information"],
        ["/dashboard/admission/add", "addProgram"],


      ];

  async function logout() {
    await api("/api/auth/logout", "POST").catch(() => {});
    window.location.href = "/login";
  }

  // Language aur logout: desktop par header mein, mobile par menu ke andar
  const actions = (
    <>
      <LangToggle />
      <button
        type="button"
        onClick={logout}
        className="rounded-lg bg-orange-700 px-4 py-2 font-medium text-white transition hover:bg-orange-800"
      >
        {t("logout")}
      </button>
    </>
  );
  const langColors =
    "[&_.lang]:border-orange-500 [&_.lang_button]:text-orange-700 [&_.lang_button.on]:bg-orange-700 [&_.lang_button.on]:text-white";

  return (
    <UserCtx.Provider value={user}>
      <header className="flex items-center justify-between gap-3 border-b-4 border-orange-500 bg-gradient-to-r from-white via-white to-orange-100 px-4 py-3 text-orange-950 shadow-md shadow-orange-500/10 rtl:bg-gradient-to-l sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/logo.jpeg"
            alt=""
            className="h-11 w-11 shrink-0 rounded-full border-[3px] border-orange-500 bg-white object-cover sm:h-14 sm:w-14"
          />
          <div className="min-w-0">
            <h1 className="m-0 truncate text-lg font-extrabold text-orange-700 sm:text-2xl">
              <bdi>{isSuper ? t("appName") : user.madrasaName}</bdi>
            </h1>
            <small className="text-orange-900/80">
              <bdi>{user.name}</bdi> · {t(isSuper ? "superAdmin" : user.role === "user" ? "teacher" : user.role)}
            </small>
          </div>
        </div>

        <div className={`hidden items-center gap-3 lg:flex ${langColors}`}>{actions}</div>

        {/* Mobile toggle button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange-700 text-2xl leading-none text-white lg:hidden"
        >
          {open ? "✕" : "☰"}
        </button>
      </header>

      <nav
        className={`${open ? "flex" : "hidden"} flex-col gap-1 border-b border-orange-100 bg-white px-4 py-3 lg:flex lg:flex-row lg:flex-wrap lg:px-6 lg:py-2`}
      >
        {links.map(([href, label]) => {
          const active = path === href || (href !== "/dashboard" && path.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3.5 py-2 no-underline transition lg:py-1.5 ${
                active ? "bg-orange-700 text-white" : "text-orange-900 hover:bg-orange-100"
              }`}
            >
              {t(label)}
            </Link>
          );
        })}
        <div className={`mt-2 flex items-center justify-between gap-3 border-t border-orange-100 pt-3 lg:hidden ${langColors}`}>
          {actions}
        </div>
      </nav>

      <main>{children}</main>
    </UserCtx.Provider>
  );
}