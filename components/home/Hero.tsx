"use client";

// Home banner: orange background, big title and a hero image.
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import heroImg from "@/app/assets/HeroImage.jpg"; // change if you want another image

export default function Hero() {
  return (
    <section className="bg-[#f28c28]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        {/* Text slides in from the left */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#111111]">
            Welcome to GearLoop
          </p>
          <h1 className="text-4xl font-extrabold leading-tight text-[#111111] md:text-6xl">
            Rent Any Gear.
            <br />
            No Compromise.
          </h1>
          <p className="mt-4 max-w-md text-[#111111]/80">
            Cameras, construction machines, vehicles and more from verified
            owners. Compare prices, pick your dates and pay securely online.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/equipment" className="btn-dark">
              Browse Equipment <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/signup" className="btn-outline">
              Become an Owner
            </Link>
          </div>
        </motion.div>

        {/* Image slides in from the right */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <Image
            src={heroImg}
            alt="Heavy equipment on a site"
            priority
            className="h-72 w-full rounded-lg object-cover shadow-xl md:h-[420px]"
          />
        </motion.div>
      </div>
    </section>
  );
}