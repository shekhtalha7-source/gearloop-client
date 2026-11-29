
"use client";

import Link from "next/link";
import Image from "next/image";

import logo from "@/app/assets/LogoClient.png";
import machine from "@/app/assets/HeroImage.jpg";

import { Sparkles, ArrowLeft } from "lucide-react";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export default function AuthLayout({
  title,
  subtitle,
  children,
}: Props) {
  return (
    <main className="grid min-h-[calc(100vh-72px)] bg-[#090909] text-white lg:grid-cols-2">

      {/* LEFT SIDE - AUTH FORM */}

      <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">

        <div className="mx-auto w-full max-w-md">

          {/* Logo */}
          <Link
            href="/"
            className="mb-10 inline-flex rounded-2xl bg-white px-5 py-3 transition-transform duration-300 hover:scale-105"
          >
            <Image
              src={logo}
              alt="GearLoop"
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          {/* Welcome Badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2">

            <Sparkles className="h-4 w-4 text-orange-500" />

            <span className="text-xs font-semibold tracking-wide text-orange-400">
              WELCOME TO GEARLOOP
            </span>

          </div>

          {/* Heading */}
          <div className="space-y-3">

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {title}
            </h1>

            <p className="text-sm leading-7 text-gray-400 sm:text-base">
              {subtitle}
            </p>

          </div>

          {/* Form Content */}
          <div className="mt-8">
            {children}
          </div>

          {/* Back Home */}
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

        </div>
      </section>


      {/* RIGHT SIDE - HERO SECTION */}

      <section className="relative hidden min-h-full items-center justify-center overflow-hidden bg-gradient-to-br from-orange-400 via-[#f28c28] to-orange-600 px-8 py-12 lg:flex">

        {/* Background Grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px)",
            backgroundSize: "55px 55px",
          }}
        />

        {/* Decorative Circles */}
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/20" />

        <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/20" />

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-2xl text-center">

          {/* Small Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/10 px-5 py-2">

            <span className="h-2 w-2 rounded-full bg-white" />

            <span className="text-xs font-bold tracking-[2px] text-black">
              EQUIPMENT RENTAL PLATFORM
            </span>

          </div>

          {/* Hero Heading */}
          <h2 className="text-5xl font-black leading-tight tracking-tight text-[#111111] xl:text-6xl">

            Rent Any Gear.

            <span className="mt-2 block text-white">
              No Compromise.
            </span>

          </h2>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-lg text-base leading-8 text-black/70">
            Find the right equipment for your next big project.
            Rent smarter, work better and grow together with GearLoop.
          </p>

          {/* Machine Image */}
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-white/30 bg-black/10 p-3 shadow-2xl shadow-black/20">

            <Image
              src={machine}
              alt="Heavy construction equipment"
              priority
              className="h-auto max-h-[390px] w-full rounded-2xl object-cover"
            />

            {/* Image Overlay */}
            <div className="absolute inset-x-3 bottom-3 rounded-b-2xl bg-gradient-to-t from-black/70 to-transparent px-6 pb-5 pt-12 text-left">

              <p className="text-lg font-bold text-white">
                GearLoop
              </p>

              <p className="text-sm text-gray-200">
                Your Equipment. Your Opportunity.
              </p>

            </div>

          </div>

          {/* Bottom Text */}
          <p className="mt-7 text-xs font-semibold tracking-widest text-black/60">
            RENT • WORK • GROW
          </p>

        </div>

      </section>

    </main>
  );
}
