"use client";

// STEP 1: Import required tools
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// STEP 2: Import Better Auth client
import { authClient } from "@/lib/auth-client";

// STEP 3: Import token helper (clears the old user's token)
import { clearToken } from "@/lib/api";

// STEP 4: Import Button component and shared layout
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";

// STEP 5: Main SignIn Component
export default function SignInPage() {
  // Router: Navigate to another page
  const router = useRouter();

  // STEP 6: Form values and status
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // STEP 7: Sign in with email and password
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await authClient.signIn.email({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message || "Sign in failed");
      return;
    }

    clearToken();
    router.push("/");
    router.refresh();
  }

  // STEP 8: Sign in with Google
  async function handleGoogle() {
    await authClient.signIn.social({ provider: "google", callbackURL: "/" });
  }

  // STEP 9: Show the page
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your GearLoop account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border px-3 py-2"
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <Button
        type="button"
        variant="outline"
        onClick={handleGoogle}
        className="mt-3 w-full"
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-sm text-gray-600">
        No account?{" "}
        <Link href="/signup" className="text-emerald-700 underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}