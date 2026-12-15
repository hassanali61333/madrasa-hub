import { handler, ok, body, str, ApiError } from "@/lib/api";
import { ownClass } from "@/lib/queries";
import { amountValue } from "@/lib/validate";
import { Result, Student } from "@/models";

const roles = ["admin", "user"];

// Ek class ke students, ek exam aur ek mazmoon ke numbers
export const GET = handler(roles, async ({ req, user }) => {
  const q = new URL(req.url).searchParams;
  const c = await ownClass(user, q.get("classId") || "");
  const exam = (q.get("exam") || "").trim();
  const subject = (q.get("subject") || "").trim();

  const students = await Student.find({ classRoom: c._id }).sort({ rollNo: 1 }).lean();
  const saved = await Result.find({ student: { $in: students.map((s) => s._id) }, exam, subject }).lean();
  const marks = new Map(saved.map((r) => [String(r.student), r]));

  return ok({
    total: saved[0]?.total ?? null,
    students: students.map((s) => ({
      id: String(s._id),
      name: s.name,
      rollNo: s.rollNo,
      obtained: marks.get(String(s._id))?.obtained ?? "",
    })),
  });
});

export const POST = handler(roles, async ({ req, user }) => {
  const b = await body(req);
  const c = await ownClass(user, b.classId);
  const exam = str(b.exam, { max: 60 });
  const subject = str(b.subject, { max: 60 });
  const total = amountValue(b.total, { min: 1, max: 1000 });
  if (!Array.isArray(b.marks)) throw new ApiError("invalid");

  const allowed = new Set((await Student.find({ classRoom: c._id }).distinct("_id")).map(String));
  const ops = b.marks
    .filter((m) => m && allowed.has(m.studentId))
    .map((m) => {
      const filter = { student: m.studentId, exam, subject };
      // khali chhora hua number = purana record hata do
      if (m.obtained === "") return { deleteOne: { filter } };
      const obtained = amountValue(m.obtained, { max: total });
      return { updateOne: { filter, update: { madrasa: user.madrasaId, total, obtained }, upsert: true } };
    });
  if (!ops.length) throw new ApiError("required");

  await Result.init();
  await Result.bulkWrite(ops);
  return ok({ saved: ops.filter((o) => o.updateOne).length });
});
