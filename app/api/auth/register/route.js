import bcrypt from "bcryptjs";
import { handler, ok, body, str, email, newPassword, ApiError } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { User, Madrasa } from "@/models";

export const POST = handler(null, async ({ req }) => {
  const b = await body(req);
  const madrasaName = str(b.madrasaName);
  const name = str(b.name);
  const phone = str(b.phone, { max: 30 });
  const mail = email(b.email);
  const password = newPassword(b.password);
  if (password !== b.confirmPassword) throw new ApiError("passwordMismatch");
  if (mail === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase()) throw new ApiError("emailTaken", 409);
  if (await User.exists({ email: mail })) throw new ApiError("emailTaken", 409);

  const madrasa = await Madrasa.create({ name: madrasaName });
  try {
    const user = await User.create({
      name, phone, email: mail,
      password: await bcrypt.hash(password, 12),
      role: "admin",
      madrasa: madrasa._id,
    });
    await createSession(user._id, req);
  } catch (e) {
    await Madrasa.deleteOne({ _id: madrasa._id });
    throw e;
  }
  return ok({ role: "admin" });
});
