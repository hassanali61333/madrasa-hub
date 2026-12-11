import { handler, ok } from "@/lib/api";

export const GET = handler(["superadmin", "admin", "user"], async ({ user }) => ok({ user }));
