import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import Shell from "@/components/Shell";

export default async function Layout({ children }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "superadmin") redirect("/dashboard");
  return <Shell user={user}>{children}</Shell>;
}
