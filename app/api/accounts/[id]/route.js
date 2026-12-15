import { handler, ok, id, ApiError } from "@/lib/api";
import { Entry } from "@/models";

export const DELETE = handler(["admin"], async ({ user, params }) => {
  const e = await Entry.findOneAndDelete({ _id: id(params.id), madrasa: user.madrasaId });
  if (!e) throw new ApiError("notFound", 404);
  return ok();
});
