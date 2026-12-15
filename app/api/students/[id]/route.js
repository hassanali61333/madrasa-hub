import { handler, ok } from "@/lib/api";
import { saveImage, deleteImage } from "@/lib/cloudinary";
import { ownClass, ownStudent, studentFields } from "@/lib/queries";
import { HifzLog, Result } from "@/models";

// GET: ek student ki details
export const GET = handler(["admin", "user"], async ({ user, params }) => {
  const s = await ownStudent(user, params.id);
  await s.populate("classRoom", "name teacherName");
  return ok({ student: s });
});

// PATCH: student edit karna (form-data, picture optional)
export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  const s = await ownStudent(user, params.id);
  const form = await req.formData();
  const b = Object.fromEntries(form);
  const c = await ownClass(user, b.classId);

  s.set({ ...studentFields(b, { editing: true }), classRoom: c._id });
  await s.validate();

  const oldImageId = s.imageId;
  const picture = await saveImage(form.get("image"), "students");
  if (picture) s.set(picture);
  try {
    await s.save();
  } catch (e) {
    await deleteImage(picture?.imageId);
    throw e;
  }
  if (picture) await deleteImage(oldImageId);
  return ok();
});

// DELETE: student aur us ki picture hatana
export const DELETE = handler(["admin"], async ({ user, params }) => {
  const s = await ownStudent(user, params.id);
  await s.deleteOne();
  await Promise.all([
    deleteImage(s.imageId),
    HifzLog.deleteMany({ student: s._id }),
    Result.deleteMany({ student: s._id }),
  ]);
  return ok();
});
