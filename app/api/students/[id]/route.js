import { handler, ok, body, id, ApiError } from "@/lib/api";
import { ownClass } from "@/lib/queries";
import { studentFields } from "@/lib/studentData";
import { Student } from "@/models";

async function ownStudent(user, studentId) {
  const s = await Student.findOne({ _id: id(studentId), madrasa: user.madrasaId });
  if (!s) throw new ApiError("notFound", 404);
  return s;
}

export const GET = handler(["admin", "user"], async ({ user, params }) => {
  const s = await ownStudent(user, params.id);
  await s.populate("classRoom", "name teacherName");
  return ok({ student: s });
});

export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  try {
    const s = await ownStudent(user, params.id);
    const b = await body(req);
    console.log("PATCH body:", b);
    const c = await ownClass(user, b.classId);
    const patch = { ...studentFields(b), classRoom: c._id };
    console.log("PATCH patch:", patch);
    s.set(patch);
    await s.save();
    return ok();
  } catch (e) {
    console.error("PATCH ERROR name:", e?.name);
    console.error("PATCH ERROR message:", e?.message);
    console.error("PATCH ERROR errors:", e?.errors);
    console.error("PATCH ERROR stack:", e?.stack);
    throw e;
  }
});
export const DELETE = handler(["admin"], async ({ user, params }) => {
  await (await ownStudent(user, params.id)).deleteOne();
  return ok();
});