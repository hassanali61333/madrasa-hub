import { handler, ok } from "@/lib/api";
import { ownStudent } from "@/lib/queries";
import { Result } from "@/models";

// Ek student ka result card (har exam alag)
export const GET = handler(["admin", "user"], async ({ req, user }) => {
  const student = await ownStudent(user, new URL(req.url).searchParams.get("studentId") || "");
  await student.populate("classRoom", "name");
  const rows = await Result.find({ student: student._id }).sort({ createdAt: 1 }).lean();

  const exams = {};
  for (const { exam, subject, total, obtained } of rows) {
    (exams[exam] ||= []).push({ subject, total, obtained });
  }

  return ok({
    student: {
      name: student.name,
      fatherName: student.fatherName,
      rollNo: student.rollNo,
      className: student.classRoom?.name || "",
    },
    exams: Object.entries(exams).map(([name, subjects]) => ({ name, subjects })),
  });
});
