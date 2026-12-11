import { cookies } from "next/headers";
// app/layout.js
import "./globals.css";   // 👈 yeh line zaroori
import "@fontsource/noto-nastaliq-urdu/400.css";
import "@fontsource/noto-nastaliq-urdu/700.css";
import "./globals.css";
import LangProvider from "@/components/LangProvider";

export const metadata = { title: "MadrasaHub", description: "Madrasa management system" };

export default async function RootLayout({ children }) {
  const lang = (await cookies()).get("lang")?.value === "ur" ? "ur" : "en";
  return (
    <html lang={lang} dir={lang === "ur" ? "rtl" : "ltr"}>
      <body>
        <LangProvider initial={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
