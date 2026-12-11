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
        ...(user.role === "admin" ? [["/dashboard/users", "Teachers"]] : []),
      ];

  async function logout() {
    await api("/api/auth/logout", "POST").catch(() => {});
    window.location.href = "/login";
  }

  return (
    <UserCtx.Provider value={user}>
      <header>
        <div>
          <h1><bdi>{isSuper ? t("appName") : user.madrasaName}</bdi></h1>
          <small><bdi>{user.name}</bdi> · {t(isSuper ? "superAdmin" : user.role)}</small>
        </div>
        <div className="row">
          <LangToggle />
          <button className="btn ghost" onClick={logout}>{t("logout")}</button>
        </div>
      </header>
      <nav>
        {links.map(([href, label]) => {
          const active = path === href || (href !== "/dashboard" && path.startsWith(href));
          return <Link key={href} href={href} className={active ? "on" : ""}>{t(label)}</Link>;
        })}
      </nav>
      <main>{children}</main>
    </UserCtx.Provider>
  );
}
