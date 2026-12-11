import { handler, ok, body, id, ApiError } from "@/lib/api";
import { Student, ClassRoom } from "@/models";

// Yeh fields form se nahi liye jate
const skip = ["_id", "__v", "madrasa", "classRoom", "createdAt", "updatedAt"];

// Class isi madrasa ki honi chahiye
async function ownClass(user, classId) {
  const c = await ClassRoom.findOne({ _id: id(classId), madrasa: user.madrasaId });
  if (!c) throw new ApiError("notFound", 404);
  return c;
}

// Student isi madrasa ka hona chahiye
async function ownStudent(user, studentId) {
  const s = await Student.findOne({ _id: id(studentId), madrasa: user.madrasaId });
  if (!s) throw new ApiError("notFound", 404);
  return s;
}

// Model mein jitne fields hain, woh form se le lo (khali chhor do)
function studentFields(b) {
  const data = {};
  for (const key of Object.keys(Student.schema.paths)) {
    if (skip.includes(key)) continue;
    const v = b[key];
    if (v === undefined || v === null || v === "") continue;
    data[key] = v;
  }
  if (!data.dateOfAdmission) delete data.dateOfAdmission;
  return data;
}

// GET: ek student ki details
export const GET = handler(["admin", "user"], async ({ user, params }) => {
  const s = await ownStudent(user, params.id);
  await s.populate("classRoom", "name teacherName");
  return ok({ student: s });
});

// PATCH: student edit karna
export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  const s = await ownStudent(user, params.id);
  const b = await body(req);
  const c = await ownClass(user, b.classId);
  s.set({ ...studentFields(b), classRoom: c._id });
  await s.save();
  return ok();
});

// DELETE: student hatana
export const DELETE = handler(["admin"], async ({ user, params }) => {
  await (await ownStudent(user, params.id)).deleteOne();
  return ok();
});