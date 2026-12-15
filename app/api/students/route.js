import { handler, ok } from "@/lib/api";
import { saveImage, deleteImage } from "@/lib/cloudinary";
import { ownClass, studentFields } from "@/lib/queries";
import { Student } from "@/models";

// GET: students ki list (class ke hisab se filter bhi)
export const GET = handler(["admin", "user"], async ({ req, user }) => {
  const filter = { madrasa: user.madrasaId };
  const classId = new URL(req.url).searchParams.get("classId");
  if (classId) filter.classRoom = (await ownClass(user, classId))._id;

  const docs = await Student.find(filter)
    .populate("classRoom", "name teacherName")
    .sort({ rollNo: 1 })
    .lean();

  const students = docs.map(({ _id, __v, madrasa, classRoom, imageId, ...s }) => ({
    ...s,
    id: String(_id),
    classId: String(classRoom?._id ?? ""),
    className: classRoom?.name ?? "",
    teacherName: classRoom?.teacherName ?? "",
  }));

  return ok({ students });
});

// POST: naya student add karna
export const POST = handler(["admin"], async ({ req, user }) => {
  const form = await req.formData();
  const b = Object.fromEntries(form);
  const c = await ownClass(user, b.classId);

  await Student.init();
  const student = new Student({ ...studentFields(b), classRoom: c._id, madrasa: user.madrasaId });
  await student.validate(); // ghalat data ho to picture upload hi na ho

  const picture = await saveImage(form.get("image"), "students");
  if (picture) student.set(picture);
  try {
    await student.save();
  } catch (e) {
    await deleteImage(picture?.imageId);
    throw e;
  }
  return ok();
});
