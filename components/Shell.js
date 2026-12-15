"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
import { useLang, LangToggle } from "./LangProvider";
import { api } from "./client";

const UserCtx = createContext(null);

export const useUser = () => useContext(UserCtx);

export default function Shell({ user, children }) {
  const { t } = useLang();
  const path = usePathname();

  const isSuper = user.role === "superadmin";

  const links = isSuper
    ? [["/superadmin", "allMadrasas"]]
    : [
        ["/dashboard", "overview"],
        ["/dashboard/classes", "classes"],
        ["/dashboard/students", "students"],
        ...(user.role === "admin"
          ? [["/dashboard/users", "Teachers"]]
          : []),
      ];

  async function logout() {
    await api("/api/auth/logout", "POST").catch(() => {});
    window.location.href = "/login";
  }

  return (
    <UserCtx.Provider value={user}>
      <div className="min-h-screen bg-gradient-to-br from-white via-orange-50 to-white p-4">
        
        <header className="bg-white border border-orange-100 rounded-2xl px-6 py-4 shadow-sm flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-orange-500">
              <bdi>
                {isSuper ? t("appName") : user.madrasaName}
              </bdi>
            </h1>

            <small className="text-gray-500">
              <bdi>{user.name}</bdi> •{" "}
              {t(isSuper ? "superAdmin" : user.role)}
            </small>
          </div>

          <div className="flex items-center gap-3">
            <LangToggle />

            <button
              onClick={logout}
              className="px-4 py-2 rounded-xl border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white transition-all duration-300"
            >
              {t("logout")}
            </button>
          </div>
        </header>

        <nav className="bg-white rounded-2xl shadow-sm border border-orange-100 p-2 flex gap-2 mb-5">
          {links.map(([href, label]) => {
            const active =
              path === href ||
              (href !== "/dashboard" &&
                path.startsWith(href));

            return (
              <Link
                key={href}
                href={href}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                  active
                    ? "bg-orange-500 text-white shadow-md"
                    : "text-gray-700 hover:bg-orange-50 hover:text-orange-500"
                }`}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>

        <main className="bg-white rounded-2xl shadow-sm p-6">
          {children}
        </main>

      </div>
    </UserCtx.Provider>
  );
}