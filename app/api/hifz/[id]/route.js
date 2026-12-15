import { handler, ok, id, ApiError } from "@/lib/api";
import { HifzLog } from "@/models";

export const DELETE = handler(["admin"], async ({ user, params }) => {
  const log = await HifzLog.findOneAndDelete({ _id: id(params.id), madrasa: user.madrasaId });
  if (!log) throw new ApiError("notFound", 404);
  return ok();
});
