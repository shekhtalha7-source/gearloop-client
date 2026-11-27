"use client";

// Keeps users out of dashboards that are not theirs.
// It never sends a logged-in user to sign in. It shows the real error instead.
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getMe } from "@/lib/api/booking";
import { getErrorMessage } from "@/lib/utils";

export default function DashboardGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Wait until the session is loaded (important on page reload)
    if (isPending) return;

    // Really not logged in: go to sign in
    if (!session) {
      router.replace("/signin");
      return;
    }

    // Logged in: ask the server for the role
    getMe()
      .then((me) => {
        // "/dashboard/owner/bookings" -> "owner"
        const area = pathname.split("/")[2];

        // Wrong area: send the user to their own dashboard
        if (area && area !== me.role) {
          router.replace(`/dashboard/${me.role}`);
          return;
        }
        setAllowed(true);
      })
      .catch((e) => setError(getErrorMessage(e, "Could not load your account")));
  }, [isPending, session, pathname, router]);

  // Show the real reason instead of a silent redirect
  if (error) {
    return (
      <div className="rounded-lg border border-red-300 p-4">
        <p className="font-semibold text-red-600">Dashboard error: {error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-dark mt-3"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!allowed) return <p>Checking access...</p>;

  return <>{children}</>;
}