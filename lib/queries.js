import { ClassRoom, Student } from "@/models";
import { ApiError, id, str } from "./api";

// Class isi madrasa ki honi chahiye
export async function ownClass(user, classId) {
  const c = await ClassRoom.findOne({ _id: id(classId), madrasa: user.madrasaId });
  if (!c) throw new ApiError("notFound", 404);
  return c;
}

// Student isi madrasa ka hona chahiye
export async function ownStudent(user, studentId) {
  const s = await Student.findOne({ _id: id(studentId), madrasa: user.madrasaId });
  if (!s) throw new ApiError("notFound", 404);
  return s;
}

export const classFields = (b) => ({ name: str(b.name), teacherName: str(b.teacherName) });

// Yeh fields form se kabhi nahi liye jate
const skip = ["_id", "__v", "madrasa", "classRoom", "image", "imageId", "createdAt", "updatedAt"];

// Model mein jitne fields hain, woh form se lo.
// editing = true ho to khali chhora hua field saaf ho jata hai.
export function studentFields(b, { editing = false } = {}) {
  const data = {};
  for (const key of Object.keys(Student.schema.paths)) {
    if (skip.includes(key) || b[key] === undefined) continue;
    if (b[key] !== "") data[key] = b[key];
    else if (editing && key !== "dateOfAdmission") data[key] = undefined;
  }
  return data;
}
