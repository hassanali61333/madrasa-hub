import bcrypt from "bcryptjs";
import { handler, ok, body, newPassword, ApiError } from "@/lib/api";
import { rateLimit } from "@/lib/rateLimit";
import { User } from "@/models";

export const PATCH = handler(["admin", "user"], async ({ req, user }) => {
  rateLimit(`password:${user.id}`);
  const b = await body(req);
  const password = newPassword(b.password);
  if (password !== b.confirmPassword) throw new ApiError("passwordMismatch");

  const account = await User.findById(user.id).select("+password");
  if (!(await bcrypt.compare(String(b.currentPassword || ""), account.password)))
    throw new ApiError("wrongPassword");

  account.password = await bcrypt.hash(password, 12);
  await account.save();
  return ok();
});
