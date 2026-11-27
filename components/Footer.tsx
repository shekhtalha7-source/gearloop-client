import Link from "next/link";
import Image from "next/image";
import logo from "@/app/assets/LogoClient.png";

export default function Footer() {
  return (
    <footer className="mt-24 bg-[#111111] text-gray-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-3">
        <div>
          <Image src={logo} alt="GearLoop" className="h-11 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-gray-400">
            Rent the equipment you need and earn from the equipment you own.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-white">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/equipment" className="hover:text-[#f28c28]">
                Browse equipment
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-[#f28c28]">
                Become an owner
              </Link>
            </li>
            <li>
              <Link href="/signin" className="hover:text-[#f28c28]">
                Sign in
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white">Payments</h4>
          <p className="mt-4 text-sm text-gray-400">
            Checkout is handled by Stripe. Your card details never touch our
            servers.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} GearLoop. All rights reserved.
      </div>
    </footer>
  );
}