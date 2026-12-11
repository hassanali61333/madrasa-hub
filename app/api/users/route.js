import bcrypt from "bcryptjs";
import { handler, ok, body, str, email, newPassword, ApiError } from "@/lib/api";
import { User } from "@/models";

export const GET = handler(["admin"], async ({ user }) => {
  const list = await User.find({ madrasa: user.madrasaId, role: "user" }).sort({ createdAt: -1 }).lean();
  return ok({
    users: list.map((u) => ({ id: String(u._id), name: u.name, phone: u.phone, email: u.email, enabled: u.enabled })),
  });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const b = await body(req);
  const fields = { name: str(b.name), phone: str(b.phone, { max: 30 }), email: email(b.email) };
  const password = newPassword(b.password);
  if (password !== b.confirmPassword) throw new ApiError("passwordMismatch");
  if (fields.email === process.env.SUPERADMIN_EMAIL?.trim().toLowerCase()) throw new ApiError("emailTaken", 409);
  if (await User.exists({ email: fields.email })) throw new ApiError("emailTaken", 409);
  await User.create({ ...fields, password: await bcrypt.hash(password, 12), role: "user", madrasa: user.madrasaId });
  return ok();
});
