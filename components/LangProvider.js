"use client";
import { createContext, useContext, useState } from "react";
import { translate } from "@/lib/i18n";

const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);

export default function LangProvider({ initial, children }) {
  const [lang, setLang] = useState(initial);
  function change(next) {
    setLang(next);
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
  }
  const t = (key) => translate(lang, key);
  return <Ctx.Provider value={{ lang, change, t }}>{children}</Ctx.Provider>;
}

export function LangToggle() {
  const { lang, change } = useLang();
  return (
    <div className="lang" dir="ltr">
      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => change("en")}>English</button>
      <button type="button" className={lang === "ur" ? "on" : ""} onClick={() => change("ur")}>اردو</button>
    </div>
  );
}
