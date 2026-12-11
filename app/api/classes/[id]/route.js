import { handler, ok, body, ApiError } from "@/lib/api";
import { ownClass, classFields } from "@/lib/queries";
import { Student } from "@/models";

export const PATCH = handler(["admin"], async ({ req, user, params }) => {
  const c = await ownClass(user, params.id);
  c.set(classFields(await body(req)));
  await c.save();
  return ok();
});

export const DELETE = handler(["admin"], async ({ user, params }) => {
  const c = await ownClass(user, params.id);
  if (await Student.exists({ classRoom: c._id })) throw new ApiError("classNotEmpty", 409);
  await c.deleteOne();
  return ok();
});
