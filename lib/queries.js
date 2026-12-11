import { ClassRoom, Student } from "@/models";
import { ApiError, id, str } from "./api";

export async function ownClass(user, classId) {
  const c = await ClassRoom.findOne({ _id: id(classId), madrasa: user.madrasaId });
  if (!c) throw new ApiError("notFound", 404);
  return c;
}

export const classFields = (b) => ({ name: str(b.name), teacherName: str(b.teacherName) });

export const studentFields = (b) => ({
  name: str(b.name),
  fatherName: str(b.fatherName),
  rollNo: str(b.rollNo, { max: 30 }),
  phone: str(b.phone, { required: false, max: 30 }),
  address: str(b.address, { required: false, max: 200 }),
});

export const studentDto = (s) => ({
  id: String(s._id),
  name: s.name,
  fatherName: s.fatherName,
  rollNo: s.rollNo,
  phone: s.phone,
  address: s.address,
  classId: String(s.classRoom?._id || ""),
  className: s.classRoom?.name || "",
  teacherName: s.classRoom?.teacherName || "",
});

export const listStudents = async (filter) =>
  (await Student.find(filter).populate("classRoom").sort({ createdAt: -1 }).lean()).map(studentDto);
