import { redirect } from "next/navigation";

import { currentAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const admin = await currentAdmin();
  redirect(admin ? "/overview" : "/login");
}
