
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Eye,
  EyeOff,
  UserRound,
  Mail,
  Camera,
  LockKeyhole,
  Upload,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { validatePassword } from "@/lib/validation";
import { uploadToImgbb } from "@/lib/imgbb";

import RoleCards from "@/components/RoleCards";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";

type SignUpRole = "customer" | "owner" | "admin";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111111] py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition-all duration-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 hover:border-white/20";

const labelClass =
  "mb-2 block text-sm font-medium text-gray-300";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [role, setRole] = useState<SignUpRole>("customer");
  const [adminCode, setAdminCode] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Create Account
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const passwordError = validatePassword(password);

    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    if (role === "admin" && !adminCode.trim()) {
      toast.error("Please enter the admin access code");
      return;
    }

    setLoading(true);

    try {
      let image = photoUrl.trim();

      if (photoFile) {
        image = await uploadToImgbb(photoFile);
      }

      if (!image) {
        toast.error("Please add a profile photo");
        return;
      }

      clearToken();

      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image,
        role: role === "admin" ? "customer" : role,
      });

      if (error) {
        toast.error(error.message || "Sign up failed");
        return;
      }

      if (role === "admin") {
        await api("/users/claim-admin", {
          method: "POST",
          body: {
            code: adminCode.trim(),
          },
        });
      }

      toast.success("Account created successfully!");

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

  // Google Signup
  async function handleGoogle() {
    if (role === "admin" && !adminCode.trim()) {
      toast.error("Please enter the admin access code");
      return;
    }

    try {
      sessionStorage.removeItem("pendingRole");
      sessionStorage.removeItem("pendingAdminCode");

      sessionStorage.setItem("pendingRole", role);

      if (role === "admin") {
        sessionStorage.setItem(
          "pendingAdminCode",
          adminCode.trim()
        );
      }

      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Google sign in failed"
      );
    }
  }

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Rent equipment or list your own on GearLoop"
    >
      <div className="space-y-6">

        {/* Heading */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-medium text-orange-400">
            <Sparkles className="h-3.5 w-3.5" />
            Join the GearLoop Community
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Get Started Today
          </h2>

          <p className="text-sm text-gray-400">
            Create your account and discover a smarter way
            to rent equipment.
          </p>
        </div>

        {/* Signup Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Full Name */}
          <div>
            <label className={labelClass}>
              Full Name
            </label>

            <div className="relative">
              <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type="text"
                required
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className={labelClass}>
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Profile Photo URL */}
          <div>
            <label className={labelClass}>
              Profile Photo URL
              <span className="ml-2 text-xs text-gray-500">
                (Optional if uploading)
              </span>
            </label>

            <div className="relative">
              <Camera className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className={labelClass}>
              Upload Profile Photo
            </label>

            <label className="group flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-white/20 bg-[#111111] p-4 transition-all duration-300 hover:border-orange-500/60 hover:bg-orange-500/5">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 transition group-hover:bg-orange-500 group-hover:text-white">
                <Upload className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white">
                  {photoFile
                    ? photoFile.name
                    : "Choose a profile photo"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  PNG, JPG or WEBP
                </p>
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setPhotoFile(e.target.files?.[0] ?? null)
                }
                className="hidden"
              />
            </label>
          </div>

          {/* Password */}
          <div>
            <label className={labelClass}>
              Password
            </label>

            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-orange-400"
                aria-label={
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

            <p className="mt-2 text-xs text-gray-500">
              At least 6 characters with an uppercase
              and a lowercase letter.
            </p>
          </div>

          {/* Account Role */}
          <div>
            <label className={labelClass}>
              Choose Your Account Type
            </label>

            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as SignUpRole)
              }
              className="w-full appearance-none rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            >
              <option value="customer">
                I want to rent equipment (Customer)
              </option>

              <option value="owner">
                I want to list my equipment (Owner)
              </option>

              <option value="admin">
                I manage the platform (Admin)
              </option>
            </select>
          </div>

          {/* Admin Code */}
          {role === "admin" && (
            <div>
              <label className={labelClass}>
                Admin Access Code
              </label>

              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-500" />

                <input
                  type="password"
                  required
                  placeholder="Enter admin access code"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Signup Button */}
          <Button
            type="submit"
            disabled={loading}
            className="group h-12 w-full rounded-xl bg-orange-500 text-sm font-bold text-black shadow-lg shadow-orange-500/10 transition-all duration-300 hover:bg-orange-400 hover:shadow-orange-500/20 disabled:opacity-60"
          >
            {loading ? (
              "Creating Account..."
            ) : (
              <span className="flex items-center justify-center gap-2">
                Create My Account

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            )}
          </Button>

          <p className="text-center text-xs text-gray-500">
            By creating an account, you agree to use
            GearLoop responsibly.
          </p>

        </form>

        {/* Divider */}
        <div className="relative flex items-center">
          <div className="h-px flex-1 bg-white/10" />

          <span className="px-4 text-xs text-gray-500">
            OR CONTINUE WITH
          </span>

          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Google Signup */}
        <div className="space-y-4">

          <RoleCards
            role={role}
            setRole={setRole}
          />

          {/* Google Admin Code */}
          {role === "admin" && (
            <input
              type="password"
              placeholder="Admin access code"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-orange-500"
            />
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogle}
            className="h-12 w-full rounded-xl border border-white/15 bg-transparent text-white transition-all hover:border-orange-500 hover:bg-orange-500/10 hover:text-white"
          >
            <svg
              viewBox="0 0 48 48"
              className="mr-2 h-5 w-5"
              aria-hidden="true"
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                transform="translate(0 4)"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.63 5.91c4.46-4.12 7.15-10.2 7.15-17.56Z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.93 23.93 0 0 0 0 21.56l7.98-6.19Z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.91-5.89l-7.63-5.91c-2.12 1.43-4.84 2.28-8.28 2.28-6.26 0-11.57-4.22-13.46-9.92l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
              />
            </svg>

            Continue with Google
          </Button>
        </div>

        {/* Sign In */}
        <div className="border-t border-white/10 pt-5 text-center">
          <p className="text-sm text-gray-400">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="font-semibold text-orange-500 transition hover:text-orange-400 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </AuthLayout>
  );
}
