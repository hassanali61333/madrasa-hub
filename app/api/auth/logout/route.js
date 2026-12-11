import { handler, ok } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export const POST = handler(null, async () => {
  await destroySession();
  return ok();
});
