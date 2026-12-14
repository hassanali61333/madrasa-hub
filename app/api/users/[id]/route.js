import cloudinary, { uploadImage } from "@/lib/cloudinary";
import { handler, ok, body, id, str, email, ApiError } from "@/lib/api";
import { User } from "@/models";

const TEACHER_ROLES = ["teacher", "user"];
const MAX_IMAGE = 5 * 1024 * 1024; // 5MB

const removeImage = (imageId) =>
  imageId ? cloudinary.uploader.destroy(imageId).catch(console.error) : null;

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
  const file = form.get("image");

  const changes = {
    name: str(form.get("name")),
    phone: str(form.get("phone"), { max: 30 }),
    email: email(form.get("email")),
  };

  const salary = Number(str(form.get("salary"), { required: false, max: 9 }) || 0);
  if (!Number.isInteger(salary) || salary < 0) throw new ApiError("Salary sahi number likhein");
  changes.salary = salary;

  // email badli ho to check karo ke kisi aur ki na ho
  if (changes.email !== teacher.email) {
    const taken =
      changes.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase() ||
      (await User.exists({ email: changes.email, _id: { $ne: teacher._id } }));
    if (taken) throw new ApiError("Ye email pehle se use ho rahi hai", 409);
  }

  // nayi picture (optional)
  const oldImageId = teacher.imageId;
  let newImageId = "";

  if (file && typeof file !== "string" && file.size > 0) {
    if (!file.type.startsWith("image/")) throw new ApiError("Sirf image allowed hai");
    if (file.size > MAX_IMAGE) throw new ApiError("Image 5MB se choti honi chahiye");

    const result = await uploadImage(file, "teachers");
    changes.image = result.secure_url;
    newImageId = changes.imageId = result.public_id;
  }

  try {
    teacher.set(changes);
    await teacher.save();
  } catch (err) {
    await removeImage(newImageId); // save fail to nayi picture hatao
    throw err;
  }

  if (newImageId) await removeImage(oldImageId); // purani picture hatao
  return ok();
});