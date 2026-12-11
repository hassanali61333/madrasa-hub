import { Student } from "@/models";

const skip = ["_id", "__v", "madrasa", "classRoom", "createdAt", "updatedAt"];

export function studentFields(b) {
  const data = {};
  for (const key of Object.keys(Student.schema.paths)) {
    if (skip.includes(key)) continue;
    const v = b[key];
    if (v === undefined || v === null || v === "") continue; // don't touch / don't set empty
    data[key] = v;
  }
  if (!data.dateOfAdmission) delete data.dateOfAdmission;
  return data;
}

export async function listStudents(filter) {
  const docs = await Student.find(filter)
    .populate("classRoom", "name teacherName")
    .sort({ rollNo: 1 })
    .lean();

  return docs.map(({ _id, __v, madrasa, classRoom, ...s }) => ({
    ...s,
    id: String(_id),
    classId: String(classRoom?._id ?? ""),
    className: classRoom?.name ?? "",
    teacherName: classRoom?.teacherName ?? "",
  }));
}