import bcrypt from "bcryptjs";
import { saveImage, deleteImage } from "@/lib/cloudinary";
import { salaryValue } from "@/lib/salary";
import { handler, ok, str, email, newPassword, ApiError } from "@/lib/api";
import { User } from "@/models";

// "user" bhi rakha hai taake purane teachers bhi list mein aate rahein
const TEACHER_ROLES = ["teacher", "user"];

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
  let form;
  try {
    form = await req.formData();
  } catch {
    throw new ApiError("badRequest");
  }
  const b = Object.fromEntries(form);

  const fields = {
    name: str(b.name),
    phone: str(b.phone, { max: 30 }),
    email: email(b.email),
    salary: salaryValue(b.salary),
  };

  const password = newPassword(b.password);
  if (password !== b.confirmPassword) throw new ApiError("passwordMismatch");

  if (fields.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase())
    throw new ApiError("emailTaken", 409);
  if (await User.exists({ email: fields.email })) throw new ApiError("emailTaken", 409);

  const picture = await saveImage(form.get("image"), "teachers");
  try {
    await User.create({
      ...fields,
      ...picture,
      password: await bcrypt.hash(password, 12),
      role: "user",
      madrasa: user.madrasaId,
    });
  } catch (e) {
    await deleteImage(picture?.imageId);
    throw e;
  }
  return ok();
});
