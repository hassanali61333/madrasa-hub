import { handler, ok, id, ApiError } from "@/lib/api";
import { Notice } from "@/models";

export const DELETE = handler(["admin"], async ({ user, params }) => {
  const n = await Notice.findOneAndDelete({ _id: id(params.id), madrasa: user.madrasaId });
  if (!n) throw new ApiError("notFound", 404);
  return ok();
});
