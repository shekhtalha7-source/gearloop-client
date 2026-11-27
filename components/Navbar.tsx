"use client";

// STEP 1: Import required tools
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

// STEP 2: Import auth, token helper, user hook and logo
import { signOut } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { useProfile } from "@/hooks/useProfile";
import logo from "@/app/assets/LogoClient.png";

// STEP 3: Main Navbar Component
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { session, profile, loading } = useProfile();
  const [open, setOpen] = useState(false);

  // Links shown in the middle (Dashboard only after login)
// If the role is known, go straight to that role's dashboard
const links = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "Equipment" },
  ...(session
    ? [
        {
          href: profile ? `/dashboard/${profile.role}` : "/dashboard",
          label: "Dashboard",
        },
      ]
    : []),
];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  async function handleSignOut() {
    await signOut();
    clearToken();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const name = profile?.name || session?.user.name || "";

  return (
    <header className="sticky top-0 z-50 bg-[#111111] text-white">
      <nav className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4">
      
{/* Logo */}
<Link
  href="/"
  onClick={() => setOpen(false)}
  className="flex items-center gap-2"
>
  <div className="flex items-center justify-center rounded-xl bg-white px-4 py-2 shadow-md transition duration-300 hover:scale-105">
    <Image
      src={logo}
      alt="GearLoop"
      priority
      className="h-8 w-auto object-contain"
    />
  </div>
</Link>


        {/* Middle links (large screens) */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition hover:text-[#f28c28] ${
                isActive(link.href) ? "text-[#f28c28]" : "text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side (large screens) */}
        <div className="hidden items-center gap-4 md:flex">
          {loading ? null : session ? (
            <>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f28c28] font-bold text-[#111111]">
                  {name.charAt(0).toUpperCase()}
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold">{name}</span>
                  {profile && (
                    <span className="block text-xs capitalize text-gray-400">
                      {profile.role}
                    </span>
                  )}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="rounded-md border border-white/30 px-4 py-2 text-sm font-semibold transition hover:bg-white hover:text-[#111111]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className="text-sm font-semibold transition hover:text-[#f28c28]"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#f28c28]"
              >
                Sign up <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Menu button (phones) */}
        <button
          className="md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </nav>

      {/* Phone menu */}
      {open && (
        <div className="border-t border-white/10 bg-[#111111] px-4 pb-5 md:hidden">
          <div className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`border-b border-white/10 py-3 font-semibold ${
                  isActive(link.href) ? "text-[#f28c28]" : "text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {loading ? null : session ? (
              <button
                onClick={handleSignOut}
                className="rounded-md border border-white/30 py-2.5 font-semibold"
              >
                Sign out ({name})
              </button>
            ) : (
              <>
                <Link
                  href="/signin"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-white/30 py-2.5 text-center font-semibold"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-[#f28c28] py-2.5 text-center font-bold text-[#111111]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}