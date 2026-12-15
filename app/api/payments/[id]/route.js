import { handler, ok, id, ApiError } from "@/lib/api";
import { Payment } from "@/models";

// Ghalti se "jama" ho gaya ho to wapas
export const DELETE = handler(["admin"], async ({ user, params }) => {
  const p = await Payment.findOneAndDelete({ _id: id(params.id), madrasa: user.madrasaId });
  if (!p) throw new ApiError("notFound", 404);
  return ok();
});
