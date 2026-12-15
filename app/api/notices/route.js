import { handler, ok, body, str } from "@/lib/api";
import { Notice } from "@/models";

export const GET = handler(["admin", "user"], async ({ user }) => {
  const list = await Notice.find({ madrasa: user.madrasaId }).sort({ createdAt: -1 }).limit(30).lean();
  return ok({
    notices: list.map(({ _id, title, message, createdAt }) => ({ id: String(_id), title, message, createdAt })),
  });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const b = await body(req);
  await Notice.create({
    madrasa: user.madrasaId,
    title: str(b.title),
    message: str(b.message, { max: 1000 }),
  });
  return ok();
});
