import { handler, ok, body } from "@/lib/api";
import { ownClass } from "@/lib/queries";
import { studentFields, listStudents } from "@/lib/studentData";
import { Student } from "@/models";

export const GET = handler(["admin", "user"], async ({ req, user }) => {
  const filter = { madrasa: user.madrasaId };
  const classId = new URL(req.url).searchParams.get("classId");
  if (classId) filter.classRoom = (await ownClass(user, classId))._id;
  return ok({ students: await listStudents(filter) });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const b = await body(req);
  const c = await ownClass(user, b.classId);
  await Student.init();
  await Student.create({ ...studentFields(b), classRoom: c._id, madrasa: user.madrasaId });
  return ok();
});