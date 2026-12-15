import { saveImage, deleteImage } from "@/lib/cloudinary";
import { salaryValue } from "@/lib/salary";
import { handler, ok, body, id, str, email, ApiError } from "@/lib/api";
import { User } from "@/models";

const TEACHER_ROLES = ["teacher", "user"];
export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  const teacher = await User.findOne({
    _id: id(params.id),
    madrasa: user.madrasaId,
    role: { $in: TEACHER_ROLES },
  });
  if (!teacher) throw new ApiError("notFound", 404);

  // ---------- 1) Enable / disable (JSON) ----------
  if (!req.headers.get("content-type")?.includes("multipart/form-data")) {
    const b = await body(req);
    if (typeof b.enabled !== "boolean") throw new ApiError("invalid");
    await User.updateOne({ _id: teacher._id }, { enabled: b.enabled });
    return ok();
  }

  // ---------- 2) Edit form (FormData) ----------
  const form = await req.formData();
  const changes = {
    name: str(form.get("name")),
    phone: str(form.get("phone"), { max: 30 }),
    email: email(form.get("email")),
    salary: salaryValue(form.get("salary")),
  };

  // email badli ho to check karo ke kisi aur ki na ho
  if (changes.email !== teacher.email) {
    const taken =
      changes.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase() ||
      (await User.exists({ email: changes.email, _id: { $ne: teacher._id } }));
    if (taken) throw new ApiError("emailTaken", 409);
  }

  const oldImageId = teacher.imageId;
  const picture = await saveImage(form.get("image"), "teachers");
  try {
    teacher.set({ ...changes, ...picture });
    await teacher.save();
  } catch (e) {
    await deleteImage(picture?.imageId);
    throw e;
  }
  if (picture) await deleteImage(oldImageId);
  return ok();
});
