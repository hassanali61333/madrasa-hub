"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { useData } from "@/components/client";
import { Loading } from "@/components/ui";

export default function Dashboard() {
  const { t } = useLang();
  const user = useUser();
  const { data, error } = useData("/api/classes");
  if (!data) return <Loading error={error} />;
  return (
    <>
 <h2 className="text-2xl font-bold text-emerald-700">
  <bdi>{user.madrasaName}</bdi>
</h2>
      <div className="stats">
        <div className="card"><b>{data.classes.length}</b>{t("classes")}</div>
        <div className="card"><b>{data.classes.reduce((n, c) => n + c.students, 0)}</b>{t("students")}</div>
        <div className="card"><b>{new Set(data.classes.map((c) => c.teacherName)).size}</b>{t("teachers")}</div>
      </div>
    <h2 className="text-2xl font-bold text-emerald-700">
  {t("classes")}
</h2>
      {data.classes.length === 0 && <p className="muted">{t("needClass")}</p>}
      <div className="grid">
        {data.classes.map((c) => (
          <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="card tile">
            <h3><bdi>{c.name}</bdi></h3>
            <p>{t("teacher")}: <bdi>{c.teacherName}</bdi></p>
            <p className="muted">{t("students")}: {c.students}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
