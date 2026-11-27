"use client";

// Gives the Navbar: the session, the profile (with role) and a loading flag.
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getMe } from "@/lib/api/booking";

type Profile = Awaited<ReturnType<typeof getMe>>;

export function useProfile() {
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const email = session?.user?.email;

  // Load the profile when a user is logged in
  useEffect(() => {
    if (!email) return;
    let cancelled = false;

    getMe()
      .then((p) => {
        if (!cancelled) setProfile(p);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      });

    return () => {
      cancelled = true;
    };
  }, [email]);

  return { session, profile: email ? profile : null, loading: isPending };
}