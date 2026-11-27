"use client";

// /dashboard sends each user to the dashboard of their role.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getMe } from "@/lib/api/booking";
import { getErrorMessage } from "@/lib/utils";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return; // wait for the session

    if (!session) {
      router.replace("/signin");
      return;
    }

    getMe()
      .then((me) => router.replace(`/dashboard/${me.role}`))
      .catch((e) => setError(getErrorMessage(e, "Could not load your account")));
  }, [isPending, session, router]);

  if (error) return <p className="text-red-600">Dashboard error: {error}</p>;
  return <p>Loading your dashboard...</p>;
}