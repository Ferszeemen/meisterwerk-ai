import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth/admin";

export default async function DemoRedirect() {
  redirect((await isAdmin()) ? "/admin" : "/demo/login");
}
