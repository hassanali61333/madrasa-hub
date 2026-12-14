"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Loading, ErrorBox } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import { classService, studentService, userService } from "@/services/apiservice";

const sumFee = (list) =>
  list.reduce((total, s) => total + (Number(s.monthlyFee) || 0), 0);

export default function Dashboard() {
  const { t } = useLang();
  const user = useUser();

  const { data, error } = useService(() => classService.list());
  const { data: usersData } = useService(() => userService.list());
  const { data: studentsData, error: studentsError } = useService(() =>
    studentService.list()
  );

  if (!data) return <Loading error={error} />;

  const students = studentsData?.students ?? [];

  const totalClasses = data.classes.length;
  const totalStudents = data.classes.reduce(
    (total, c) => total + (c.students || 0),
    0
  );
  const totalTeachers = usersData?.users?.length ?? 0;
  const totalFee = studentsData ? sumFee(students).toLocaleString("en-PK") : "...";

  return (
    <>
      <h2 className="text-2xl font-bold text-emerald-700">
        <bdi>{user.madrasaName}</bdi>
      </h2>

      <ErrorBox code={studentsError} />

      <div className="stats">
        <div className="card">
          <b>{totalClasses}</b>
          {t("classes")}
        </div>
        <div className="card">
          <b>{totalStudents}</b>
          {t("students")}
        </div>
        <div className="card">
          <b>{totalTeachers}</b>
          {t("teachers")}
        </div>
        <div className="card">
          <b dir="ltr">Rs {totalFee}</b>
          {t("Total MonthlyFee")}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-emerald-700">{t("classes")}</h2>

      {data.classes.length === 0 && <p className="muted">{t("needClass")}</p>}

      <div className="grid">
        {data.classes.map((c) => (
          <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="card tile">
            <h3>
              <bdi>{c.name}</bdi>
            </h3>
            <p>
              {t("teacher")}: <bdi>{c.teacherName}</bdi>
            </p>
            <p className="muted">
              {t("students")}: {c.students}
            </p>
            <p className="muted">
              {t("monthlyFee")}:{" "}
              <bdi dir="ltr">
                Rs{" "}
                {sumFee(students.filter((s) => s.classId === c.id)).toLocaleString("en-PK")}
              </bdi>
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}