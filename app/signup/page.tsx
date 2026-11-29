
"use client";

// app/signup/page.tsx
// GearLoop Signup Page
// Customer, Owner and Admin signup

// STEP 1: Import required tools
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

// STEP 2: Import Better Auth and helpers
import { authClient } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { validatePassword } from "@/lib/validation";
import { uploadToImgbb } from "@/lib/imgbb";
import RoleCards from "@/components/RoleCards";

// STEP 3: Import UI components
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";

// Signup role types
type SignUpRole = "customer" | "owner" | "admin";

// Common input style
const inputClass = "w-full rounded-md border px-3 py-2";

// STEP 4: Signup Component
export default function SignUpPage() {
  const router = useRouter();

  // STEP 5: Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [role, setRole] = useState<SignUpRole>("customer");
  const [adminCode, setAdminCode] = useState("");

  // Password Show / Hide
  const [showPassword, setShowPassword] = useState(false);

  // Signup loading state
  const [loading, setLoading] = useState(false);

  // STEP 6: Create Account
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Check password requirements
    const passwordError = validatePassword(password);

    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    // Admin requires an access code
    if (role === "admin" && !adminCode.trim()) {
      toast.error("Please enter the admin access code");
      return;
    }

    setLoading(true);

    try {
      // STEP 7: Get profile image
      // Uploaded photo takes priority over photo link
      let image = photoUrl.trim();

      if (photoFile) {
        image = await uploadToImgbb(photoFile);
      }

      // Profile photo is required in this form
      if (!image) {
        toast.error("Please add a photo link or upload a photo");
        return;
      }

      // Remove an old user's cached token before signup
      clearToken();

      // STEP 8: Create Better Auth account
      // Admin initially signs up as customer.
      // The server will verify the admin access code.
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image,
        role: role === "admin" ? "customer" : role,
      });

      // Signup error
      if (error) {
        toast.error(error.message || "Sign up failed");
        return;
      }

      // STEP 9: Upgrade account to Admin only when requested
      if (role === "admin") {
        await api("/users/claim-admin", {
          method: "POST",
          body: {
            code: adminCode.trim(),
          },
        });
      }

      // STEP 10: Signup successful
      toast.success("Account created successfully!");

      // Go to Home page
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

    // STEP 11: Signup / Login with Google
  async function handleGoogle() {
    // Admin needs a code before we send the user to Google
    if (role === "admin" && !adminCode.trim()) {
      toast.error("Please enter the admin access code");
      return;
    }

    try {
      // Clear old values, then save the chosen role (read after Google returns)
      sessionStorage.removeItem("pendingRole");
      sessionStorage.removeItem("pendingAdminCode");
      sessionStorage.setItem("pendingRole", role);
      if (role === "admin") {
        sessionStorage.setItem("pendingAdminCode", adminCode.trim());
      }

      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/", // MUST be "/" (there is no /auth/finish page)
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign in failed");
    }
  }

  // STEP 12: Signup Page UI
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Rent equipment or list your own on GearLoop"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* Full Name */}
        <input
          type="text"
          required
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />

        {/* Email */}
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />

        {/* Photo URL */}
        <input
          type="url"
          placeholder="Photo link (https://...)"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          className={inputClass}
        />

        {/* Upload Photo */}
        <label className="block text-sm text-gray-600">
          or upload a photo

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setPhotoFile(e.target.files?.[0] ?? null)
            }
            className={`${inputClass} mt-1`}
          />
        </label>

        {/* Password with Show / Hide */}
        <div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-12`}
            />

            {/* Show / Hide Password button */}
            <button
              type="button"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-900"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              title={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Password Requirements */}
          <p className="mt-1 text-xs text-gray-500">
            At least 6 characters with an uppercase and a lowercase letter.
          </p>
        </div>

        {/* Select Account Role */}
        <select
          value={role}
          onChange={(e) =>
            setRole(e.target.value as SignUpRole)
          }
          className={inputClass}
        >
          <option value="customer">
            I want to rent equipment (Customer)
          </option>

          <option value="owner">
            I want to list my equipment (Owner)
          </option>

          <option value="admin">
            I manage the platform (Admin, needs a code)
          </option>
        </select>

        {/* Admin Access Code */}
        {role === "admin" && (
          <input
            type="password"
            required
            placeholder="Admin access code"
            value={adminCode}
            onChange={(e) => setAdminCode(e.target.value)}
            className={inputClass}
          />
        )}

        {/* Signup Button */}
        <Button
          type="submit"
          disabled={loading}
          className="w-full"
        >
          {loading ? "Creating..." : "Sign up"}
        </Button>
      </form>

     {/* Google Signup */}
<div className="mt-4 space-y-3">
  <p className="text-sm text-gray-600">Continue with Google as:</p>

  <RoleCards role={role} setRole={setRole} />


  {/* Admin হলে code চাই */}
  {role === "admin" && (
    <input
      type="password"
      placeholder="Admin access code"
      value={adminCode}
      onChange={(e) => setAdminCode(e.target.value)}
      className={inputClass}
    />
  )}

  <Button
    type="button"
    variant="outline"
    onClick={handleGoogle}
    className="w-full"
  >
    Continue with Google
  </Button>
</div>


      {/* Already have an account */}
      <p className="mt-6 text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="text-emerald-700 underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
