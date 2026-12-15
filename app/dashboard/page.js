"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { useUser } from "@/components/Shell";
import { Loading, ErrorBox } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import {
  classService,
  studentService,
  userService,
  paymentService,
  noticeService,
} from "@/services/apiservice";
import { thisMonth } from "@/lib/dates";

function CountUp({ value = 0, duration = 900 }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.max(0, Math.min((now - start) / duration, 1));
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return shown.toLocaleString("en-PK");
}

const sumFee = (list) =>
  list.reduce((total, s) => total + (Number(s.monthlyFee) || 0), 0);

const card =
  "rounded-2xl border border-orange-200 bg-white p-5 shadow-sm shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/20";

export default function Dashboard() {
  const { t } = useLang();
  const user = useUser();
  const isAdmin = user.role === "admin";

  const { data, error } = useService(() => classService.list());
  const { data: studentsData, error: studentsError } = useService(() =>
    studentService.list()
  );
  // teachers aur fees sirf admin dekh sakta hai
  const { data: usersData } = useService(async () =>
    isAdmin ? userService.list() : null
  );
  const { data: fees } = useService(async () =>
    isAdmin ? paymentService.list({ kind: "fee", month: thisMonth() }) : null
  );
  const { data: noticeData } = useService(() => noticeService.list());

  if (!data) return <Loading error={error} />;

  const students = studentsData?.students ?? [];

  const stats = [
    { key: "classes", value: data.classes.length, icon: "📚" },
    {
      key: "students",
      value: data.classes.reduce((n, c) => n + (c.students || 0), 0),
      icon: "👨‍🎓",
    },
    ...(isAdmin
      ? [
          { key: "teachers", value: usersData?.users?.length ?? 0, icon: "👨‍🏫" },
          { key: "totalMonthlyFee", value: sumFee(students), icon: "💰", money: true },
          { key: "collected", value: fees?.collected ?? 0, icon: "✅", money: true },
          { key: "pending", value: fees?.pending ?? 0, icon: "⏳", money: true },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="rounded-2xl border border-orange-200 border-s-8 border-s-orange-500 bg-gradient-to-r from-white via-white to-orange-100 p-6 rtl:bg-gradient-to-l">
        <h2 className="m-0 text-3xl font-extrabold text-orange-700">
          <bdi>{user.madrasaName}</bdi>
        </h2>
        <p className="mt-1 text-orange-900/70">{t("overview")}</p>
      </div>

      <ErrorBox code={studentsError} />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.key} className={`${card} flex items-center gap-4`}>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-3xl">
              {s.icon}
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-700">
                <bdi dir="ltr">
                  {s.money && "Rs "}
                  <CountUp value={s.value} />
                </bdi>
              </div>
              <div className="font-medium text-gray-600">{t(s.key)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Elaan */}
      {noticeData?.notices.slice(0, 2).map((n) => (
        <div
          key={n.id}
          className="rounded-2xl border border-orange-200 border-s-8 border-s-orange-500 bg-orange-50 p-4"
        >
          <h3 className="m-0 font-bold text-orange-700">
            📢 <bdi>{n.title}</bdi>
          </h3>
          <p className="mt-1 text-gray-700" dir="auto">
            {n.message}
          </p>
        </div>
      ))}

      <h2 className="text-2xl font-bold text-orange-700">{t("classes")}</h2>

      {data.classes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-orange-300 bg-orange-50 p-6 text-center text-gray-600">
          {t("needClass")}
        </div>
      )}

      {/* Classes Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.classes.map((c) => (
          <Link
            key={c.id}
            href={`/dashboard/classes/${c.id}`}
            className={`${card} border-t-4 border-t-orange-500 text-gray-700 no-underline`}
          >
            <h3 className="mb-3 text-xl font-bold text-orange-700">
              <bdi>{c.name}</bdi>
            </h3>
            <div className="space-y-2">
              <p>
                <span className="font-semibold">{t("teacher")}:</span>{" "}
                <bdi>{c.teacherName}</bdi>
              </p>
              <p className="text-gray-500">
                {t("students")}: {c.students}
              </p>
              {isAdmin && (
                <p className="text-gray-500">
                  {t("monthlyFee")}:
                  <bdi dir="ltr" className="ms-2 font-semibold text-orange-700">
                    Rs{" "}
                    {sumFee(students.filter((s) => s.classId === c.id)).toLocaleString("en-PK")}
                  </bdi>
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}