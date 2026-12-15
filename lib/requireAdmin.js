import { redirect } from "next/navigation";
import { getSessionUser } from "./auth";

// Sirf admin wale pages ke layout mein use hota hai
export default async function AdminOnly({ children }) {
  if ((await getSessionUser())?.role !== "admin") redirect("/dashboard");
  return children;
}
