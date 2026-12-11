import bcrypt from "bcryptjs";
import cloudinary, { uploadImage } from "@/lib/cloudinary";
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
      enabled: u.enabled,
      image: u.image || "",
    })),
  });
});

const MAX_IMAGE = 5 * 1024 * 1024; // 5MB


export const POST = handler(["admin"], async ({ req, user }) => {
  // ---------- Form parhna ----------
  let form;
  try {
    form = await req.formData();
  } catch (err) {
    console.log("FORMDATA ERROR:", err);
    throw new ApiError("badRequest");
  }

  const file = form.get("image");
  form.delete("image");
  const b = Object.fromEntries(form);

  // ---------- IMAGE DEBUG ----------
  console.log("========== IMAGE UPLOAD DEBUG ==========");
  console.log("File received:", !!file);
  console.log("File name:", file?.name);
  console.log("File type:", file?.type);
  console.log("File size:", file?.size);
  console.log("Is string:", typeof file === "string");
  console.log("Form fields:", Object.keys(b));

  // ---------- Validation ----------
  const fields = {
    name: str(b.name),
    phone: str(b.phone, { max: 30 }),
    email: email(b.email),
  };

  const password = newPassword(b.password);

  if (password !== b.confirmPassword)
    throw new ApiError("passwordMismatch");

  if (fields.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase())
    throw new ApiError("emailTaken", 409);

  if (await User.exists({ email: fields.email }))
    throw new ApiError("emailTaken", 409);

  // ---------- Image check ----------
  const hasImage = file && typeof file !== "string" && file.size > 0;

  console.log("HAS IMAGE:", hasImage);

  if (hasImage && !file.type.startsWith("image/"))
    throw new ApiError("invalidImage");

  if (hasImage && file.size > MAX_IMAGE)
    throw new ApiError("imageTooLarge");

  // ---------- Cloudinary upload ----------
  let image = "";
  let imageId = "";

  if (hasImage) {
    try {
      console.log("Starting Cloudinary upload...");

      const result = await uploadImage(file, "teachers");

      console.log("CLOUDINARY RESULT:", result);

      image = result.secure_url;
      imageId = result.public_id;

      console.log("IMAGE URL:", image);
      console.log("IMAGE ID:", imageId);
    } catch (err) {
      console.log("CLOUDINARY ERROR:", err);
      throw err;
    }
  } else {
    console.log("NO IMAGE SELECTED - SKIPPING UPLOAD");
  }

  // ---------- DB mein save ----------
  try {
    const newUser = await User.create({
      ...fields,
      password: await bcrypt.hash(password, 12),
      role: "user",
      madrasa: user.madrasaId,
      image,
      imageId,
    });

    console.log("========== USER CREATED ==========");
    console.log("User ID:", newUser._id);
    console.log("Saved image:", newUser.image);
    console.log("Saved imageId:", newUser.imageId);
    console.log("==================================");
  } catch (err) {
    console.log("CREATE ERROR:", err);

    if (imageId)
      await cloudinary.uploader.destroy(imageId).catch(() => {});

    throw err;
  }

  console.log("========== UPLOAD DEBUG END ==========");

  return ok();
});
