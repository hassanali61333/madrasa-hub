import { handler, ok, body, id, ApiError } from "@/lib/api";
import { User } from "@/models";

export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  const b = await body(req);
  if (typeof b.enabled !== "boolean") throw new ApiError("invalid");
  const u = await User.findOneAndUpdate(
    { _id: id(params.id), madrasa: user.madrasaId, role: "user" },
    { enabled: b.enabled }
  );
  if (!u) throw new ApiError("notFound", 404);
  return ok();
});
