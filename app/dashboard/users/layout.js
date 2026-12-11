import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

export default async function Layout({ children }) {
  if ((await getSessionUser())?.role !== "admin") redirect("/dashboard");
  return children;
}
