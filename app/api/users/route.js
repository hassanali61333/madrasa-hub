import bcrypt from "bcryptjs";
import cloudinary, { uploadImage } from "@/lib/cloudinary";
import { handler, ok, str, email, newPassword, ApiError } from "@/lib/api";
import { User } from "@/models";

// "user" bhi rakha hai taake purane teachers bhi list mein aate rahein
const TEACHER_ROLES = ["teacher", "user"];
const MAX_IMAGE = 5 * 1024 * 1024; // 5MB

export const GET = handler(["admin"], async ({ user }) => {
  const list = await User.find({ madrasa: user.madrasaId, role: { $in: TEACHER_ROLES } })
    .sort({ createdAt: -1 })
    .lean();

  return ok({
    users: list.map((u) => ({
      id: String(u._id),
      name: u.name,
      phone: u.phone,
      email: u.email,
      salary: u.salary || 0,
      enabled: u.enabled,
      image: u.image || "",
    })),
  });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  // ---------- Form parhna ----------
  let form;
  try {
    form = await req.formData();
  } catch (err) {
    console.error("FORMDATA ERROR:", err);
    throw new ApiError("badRequest");
  }

  const file = form.get("image");
  form.delete("image");
  const b = Object.fromEntries(form);

  // ---------- Validation ----------
  const fields = {
    name: str(b.name),
    phone: str(b.phone, { max: 30 }),
    email: email(b.email),
  };

  const salary = Number(str(b.salary, { required: false, max: 9 }) || 0);
  if (!Number.isInteger(salary) || salary < 0) throw new ApiError("Salary sahi number likhein");

  const password = newPassword(b.password);
  if (password !== b.confirmPassword) throw new ApiError("passwordMismatch");

  if (fields.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase())
    throw new ApiError("emailTaken", 409);

  if (await User.exists({ email: fields.email })) throw new ApiError("emailTaken", 409);

  // ---------- Image check ----------
  const hasImage = file && typeof file !== "string" && file.size > 0;
  if (hasImage && !file.type.startsWith("image/")) throw new ApiError("invalidImage");
  if (hasImage && file.size > MAX_IMAGE) throw new ApiError("imageTooLarge");

  // ---------- Cloudinary upload ----------
  let image = "";
  let imageId = "";

  if (hasImage) {
    try {
      const result = await uploadImage(file, "teachers");
      image = result.secure_url;
      imageId = result.public_id;
    } catch (err) {
      console.error("CLOUDINARY ERROR:", err);
      throw err;
    }
  }

  // ---------- DB mein save ----------
  try {
    await User.create({
      ...fields,
      salary,
      password: await bcrypt.hash(password, 12),
      role: "user",
      madrasa: user.madrasaId,
      image,
      imageId,
    });
  } catch (err) {
    console.error("CREATE ERROR:", err);
    if (imageId) await cloudinary.uploader.destroy(imageId).catch(() => {});
    throw err;
  }

  return ok();
});