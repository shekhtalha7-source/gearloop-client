"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import { api, clearToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function PendingRoleHandler() {
  const { data: session } = authClient.useSession();

  useEffect(() => {
    // Wait until Google login is finished
    if (!session?.user) return;

    // Nothing saved from the signup page, so do nothing
    const role = sessionStorage.getItem("pendingRole");
    const code = sessionStorage.getItem("pendingAdminCode");
    if (!role) return;

    // Remove right away so it runs only once
    sessionStorage.removeItem("pendingRole");
    sessionStorage.removeItem("pendingAdminCode");

    (async () => {
      try {
        // Save customer / owner choice on the server
        if (role === "owner" || role === "customer") {
          await api("/users/set-role", { method: "POST", body: { role } });
        }

        // Admin needs the secret code
        if (role === "admin" && code) {
          await api("/users/claim-admin", { method: "POST", body: { code } });
        }

        // Drop the old cached token
        clearToken();

        // Reload session from the database (ignore cookie cache)
        await authClient.getSession({ query: { disableCookieCache: true } });

        // Full page reload so the Navbar shows the new role
        window.location.href = "/";
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not set role");
      }
    })();
  }, [session]);

  return null;
}