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
} from "@/services/apiservice";

function CountUp({ value = 0, duration = 900 }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let frame;

    const start = performance.now();

    const tick = (now) => {
      const progress = Math.max(
        0,
        Math.min((now - start) / duration, 1)
      );

      setShown(
        Math.round(
          value * (1 - Math.pow(1 - progress, 3))
        )
      );

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return shown.toLocaleString("en-PK");
}

const sumFee = (list) =>
  list.reduce(
    (total, s) => total + (Number(s.monthlyFee) || 0),
    0
  );

export default function Dashboard() {
  const { t } = useLang();
  const user = useUser();

  const { data, error } = useService(() =>
    classService.list()
  );

  const { data: usersData } = useService(() =>
    userService.list()
  );

  const { data: studentsData, error: studentsError } =
    useService(() => studentService.list());

  if (!data) {
    return <Loading error={error} />;
  }

  const students = studentsData?.students ?? [];

  const stats = [
    {
      key: "classes",
      value: data.classes.length,
      icon: "📚",
    },
    {
      key: "students",
      value: data.classes.reduce(
        (n, c) => n + (c.students || 0),
        0
      ),
      icon: "👨‍🎓",
    },
    {
      key: "teachers",
      value: usersData?.users?.length ?? 0,
      icon: "👨‍🏫",
    },
    {
      key: "Total Fees",
      value: sumFee(students),
      icon: "💰",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-orange-500">
          <bdi>{user.madrasaName}</bdi>
        </h2>

        <p className="text-gray-500 mt-1">
          {t("overview")}
        </p>
      </div>

      <ErrorBox code={studentsError} />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => (
          <div
            key={s.key}
            className="bg-white border border-orange-300 rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="text-3xl mb-3">
              {s.icon}
            </div>

            <div className="text-3xl font-bold text-orange-500">
              <CountUp value={s.value} />
            </div>

            <div className="text-gray-600 mt-2 font-medium">
              {t(s.key)}
            </div>
          </div>
        ))}
      </div>

      {/* Classes Heading */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-orange-500">
          {t("classes")}
        </h2>
      </div>

      {data.classes.length === 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 text-center text-gray-600">
          {t("needClass")}
        </div>
      )}

      {/* Classes Grid */}
      <div className="grid grid-cols-1  md:grid-cols-2 xl:grid-cols-3 gap-5">
        {data.classes.map((c) => (
          <Link
            key={c.id}
            href={`/dashboard/classes/${c.id}`}
            className="bg-white border border-orange-100 rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <h3 className="text-xl font-bold text-orange-500 mb-4">
              <bdi>{c.name}</bdi>
            </h3>

            <div className="space-y-2">
              <p className="text-gray-700">
                <span className="font-semibold">
                  {t("teacher")}:
                </span>{" "}
                <bdi>{c.teacherName}</bdi>
              </p>

              <p className="text-gray-500">
                {t("students")}: {c.students}
              </p>

              <p className="text-gray-500">
                {t("monthlyFee")}:
                <span className="ml-2 font-semibold text-orange-500">
                  Rs{" "}
                  {sumFee(
                    students.filter(
                      (s) => s.classId === c.id
                    )
                  ).toLocaleString("en-PK")}
                </span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}