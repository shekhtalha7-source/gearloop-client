// STEP 1: Import required tools
import Link from "next/link";
import Image from "next/image";

// STEP 2: Import logo and machine image
import logo from "@/app/assets/LogoClient.png";
import machine from "@/app/assets/HeroImage.jpg";

// STEP 3: Props the layout receives
type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

// STEP 4: Layout. Form on the left, orange panel with the machine on the right
export default function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <main className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      {/* Left side: logo + form */}
      <section className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 inline-block">
            <Image src={logo} alt="GearLoop" className="h-12 w-auto" />
          </Link>

          <h1 className="text-3xl font-extrabold text-[#111111]">{title}</h1>
          <p className="mt-2 text-gray-600">{subtitle}</p>

          <div className="mt-6">{children}</div>
        </div>
      </section>

      {/* Right side: orange panel (hidden on phones and tablets) */}
      <section className="relative hidden items-center justify-center overflow-hidden bg-[#f28c28] lg:flex">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.18) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to bottom, black, transparent 75%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 75%)",
          }}
        />
        <div className="relative px-10 text-center">
          <h2 className="text-5xl font-extrabold leading-tight text-[#111111]">
            Rent Any Gear.
            <span className="block text-white">No Compromise.</span>
          </h2>
          <Image src={machine} alt="Heavy equipment" className="mx-auto mt-10 h-auto w-full max-w-lg" />
        </div>
      </section>
    </main>
  );
}