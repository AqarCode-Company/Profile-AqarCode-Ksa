import { redirect } from "next/navigation";

import { sessionToken } from "@/lib/api";

export default async function Home() {
  const token = await sessionToken();
  redirect(token ? "/projects" : "/login");
}
