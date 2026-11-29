"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function PendingRoleHandler() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (!session?.user) return; // login হওয়ার আগে কিছু করবে না

    const role = sessionStorage.getItem("pendingRole");
    const code = sessionStorage.getItem("pendingAdminCode");
    if (!role) return; // কিছু pending না থাকলে কিছুই হবে না

    sessionStorage.removeItem("pendingRole");
    sessionStorage.removeItem("pendingAdminCode");

    (async () => {
      try {
       // customer and owner are both saved on the server now
if (role === "owner" || role === "customer") {
  await api("/users/set-role", { method: "POST", body: { role } });
}
if (role === "admin" && code) {
  await api("/users/claim-admin", { method: "POST", body: { code } });
}
        await authClient.getSession({ query: { disableCookieCache: true } });
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not set role");
      }
    })();
  }, [session, router]);

  return null;
}