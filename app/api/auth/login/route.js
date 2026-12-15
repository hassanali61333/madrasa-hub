import bcrypt from "bcryptjs";
import { handler, ok, body, email, ApiError } from "@/lib/api";
import { createSession, ensureSuperAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { User, Madrasa } from "@/models";

export const POST = handler(null, async ({ req }) => {
  const b = await body(req);
  const mail = email(b.email);
  const password = typeof b.password === "string" ? b.password : "";
  rateLimit(`login:${mail}`);
  await ensureSuperAdmin();
  const user = await User.findOne({ email: mail }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) throw new ApiError("badLogin", 401);
  if (!user.enabled) throw new ApiError("disabled", 403);
  if (user.role !== "superadmin") {
    const madrasa = await Madrasa.findById(user.madrasa);
    if (!madrasa?.enabled) throw new ApiError("disabled", 403);
  }
  await createSession(user._id, req);
  return ok({ role: user.role });
});
