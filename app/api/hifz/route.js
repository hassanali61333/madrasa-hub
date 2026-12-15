import { handler, ok, body, str } from "@/lib/api";
import { ownStudent } from "@/lib/queries";
import { dateValue } from "@/lib/validate";
import { HifzLog } from "@/models";

const roles = ["admin", "user"]; // teacher bhi sabaq likh sakta hai

export const GET = handler(roles, async ({ req, user }) => {
  const student = await ownStudent(user, new URL(req.url).searchParams.get("studentId") || "");
  const logs = await HifzLog.find({ student: student._id }).sort({ date: -1 }).limit(60).lean();
  return ok({
    studentId: String(student._id),
    logs: logs.map(({ _id, date, sabaq, sabqi, manzil, quality, note }) => ({
      id: String(_id), date, sabaq, sabqi, manzil, quality, note,
    })),
  });
});

// Ek din ka ek record: dobara save karne par update hota hai
export const POST = handler(roles, async ({ req, user }) => {
  const b = await body(req);
  const student = await ownStudent(user, b.studentId);
  const optional = { required: false, max: 200 };

  await HifzLog.init();
  await HifzLog.findOneAndUpdate(
    { student: student._id, date: dateValue(b.date) },
    {
      madrasa: user.madrasaId,
      sabaq: str(b.sabaq, optional),
      sabqi: str(b.sabqi, optional),
      manzil: str(b.manzil, optional),
      quality: str(b.quality, { required: false }) || "good",
      note: str(b.note, optional),
    },
    { upsert: true, runValidators: true }
  );
  return ok();
});
