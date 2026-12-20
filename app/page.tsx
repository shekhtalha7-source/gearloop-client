// Home page. Server component, so the data is ready when the page loads.
import Link from "next/link";
import {
  HardHat,
  Camera,
  Truck,
  Tractor,
  Laptop,
  PartyPopper,
  BadgeDollarSign,
  ShieldCheck,
  CalendarClock,
  Lock,
  Search,
  CreditCard,
  PackageCheck,
  ArrowRight,
} from "lucide-react";
import Hero from "@/components/home/Hero";
import Reveal from "@/components/home/Reveal";
import SectionTitle from "@/components/home/SectionTitle";
import GearCard from "@/components/GearCard";
import { getFeaturedEquipment, getReviews } from "@/lib/api/equipment";

// The six categories (same names as the server)
const categories = [
  { name: "Construction Equipment", icon: HardHat },
  { name: "Photography Equipment", icon: Camera },
  { name: "Vehicles & Transportation", icon: Truck },
  { name: "Agriculture Equipment", icon: Tractor },
  { name: "Electronics", icon: Laptop },
  { name: "Event Equipment", icon: PartyPopper },
];

// Why choose us
const benefits = [
  { title: "Affordable Prices", text: "Clear daily, weekly and monthly rates with no hidden fees.", icon: BadgeDollarSign },
  { title: "Verified Owners", text: "Every listing is approved by our team before it goes live.", icon: ShieldCheck },
  { title: "Flexible Periods", text: "Rent for a day, a week or a month. You choose the dates.", icon: CalendarClock },
  { title: "Secure Payments", text: "Payments are handled safely online through Stripe.", icon: Lock },
];

// How it works
const steps = [
  { title: "Find Equipment", text: "Search and filter by category, price and location.", icon: Search },
  { title: "Book and Pay", text: "Pick your dates and pay securely with Stripe.", icon: CreditCard },
  { title: "Pick Up and Return", text: "Get your gear, use it, and return it on time.", icon: PackageCheck },
];

// Small helper: shows 5 stars, filled ones are orange, the rest are gray
const Stars = ({ rating, size = "text-base" }: { rating: number; size?: string }) => {
  const safe = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <div className={`${size} leading-none tracking-wider`} role="img" aria-label={`${safe} out of 5 stars`}>
      <span className="text-[#f28c28]">{"★".repeat(safe)}</span>
      <span className="text-gray-300">{"★".repeat(5 - safe)}</span>
    </div>
  );
};

export default async function HomePage() {
  // If the server is down, show empty lists instead of crashing
  const [featured, reviews] = await Promise.all([
    getFeaturedEquipment().catch(() => []),
    getReviews().catch(() => []),
  ]);

  // Average rating, shown under the section title
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  // First review is the big one, the next 3 are small
  const [featuredReview, ...others] = reviews.slice(0, 4);

  return (
    <div>
      {/* 1. Banner */}
      <Hero />

      
{/* 2. Categories */}
<section className="mx-auto max-w-6xl px-4 py-20">
  {/* Heading */}
  <div className="mx-auto mb-12 max-w-2xl text-center">
    <span className="inline-block rounded-full border border-[#f28c28]/40 bg-[#f28c28]/10 px-4 py-1 text-sm font-semibold uppercase tracking-wider text-[#f28c28]">
      Categories
    </span>

   <h2 className="mt-4 text-3xl font-extrabold leading-tight text-current md:text-4xl">
      Popular <span className="text-[#f28c28]">Equipment</span> Categories
    </h2>

    {/* Divider: line, dot, line */}
    <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
      <span className="h-0.5 w-10 bg-[#f28c28]" />
      <span className="h-2 w-2 rounded-full bg-[#f28c28]" />
      <span className="h-0.5 w-10 bg-[#f28c28]" />
    </div>

    <p className="mt-4 text-gray-600">
      Choose a category and find the right gear for your job.
    </p>
  </div>

  {/* tomar ager grid ekhane thakbe */}

  <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {categories.map((c, i) => (
      <Reveal key={c.name} delay={i * 0.07} className="h-full">
        <Link
          href={`/equipment?category=${encodeURIComponent(c.name)}`}
          className="group relative flex h-full items-center gap-4 overflow-hidden rounded-xl border border-gray-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#f28c28] hover:shadow-lg"
        >
          {/* Orange line at the bottom, grows on hover */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-1 w-0 bg-[#f28c28] transition-all duration-300 group-hover:w-full"
          />

          {/* Icon box: light orange, solid orange on hover */}
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f28c28]/10 text-[#f28c28] transition-colors duration-300 group-hover:bg-[#f28c28] group-hover:text-white">
            <c.icon className="h-7 w-7" />
          </span>

          <span className="flex-1 text-lg font-bold text-[#111111]">{c.name}</span>

          {/* Arrow slides in on hover */}
          <ArrowRight className="h-5 w-5 shrink-0 -translate-x-2 text-[#f28c28] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </Link>
      </Reveal>
    ))}
  </div>
</section>
      {/* 3. Featured equipment */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle
            label="Featured"
            title="Latest Equipment"
            text="Fresh listings from trusted owners."
          />
          {featured.length === 0 ? (
            <p className="text-center">No equipment yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, i) => (
                <Reveal key={item._id} delay={(i % 3) * 0.1} className="h-full">
                  <GearCard item={item} />
                </Reveal>
              ))}
            </div>
          )}
          <div className="mt-10 text-center">
            <Link href="/equipment" className="btn-dark">
              See All Equipment
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Why choose us */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle
            label="Why Choose Us"
            title="Unmatched Reliability for Every Project"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.08} className="h-full">
                <div className="group relative flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 transition duration-300 hover:border-[#f28c28] hover:shadow-lg">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f28c28]/10 transition-colors duration-300 group-hover:bg-[#f28c28]">
                    <b.icon className="h-6 w-6 text-[#f28c28] transition-colors duration-300 group-hover:text-white" />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#111111]">{b.title}</h3>

                  <span className="mt-3 block h-0.5 w-8 bg-[#f28c28]" />

                  <p className="mt-3 text-sm leading-relaxed text-gray-600">{b.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section className="bg-[#111111] py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle
            light
            label="How It Works"
            title="Rent in Three Easy Steps"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12} className="h-full">
                <div className="h-full rounded-lg border border-white/10 p-6 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f28c28] text-[#111111]">
                    <s.icon className="h-7 w-7" />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-[#f28c28]">Step {i + 1}</p>
                  <h3 className="mt-1 text-xl font-bold text-white">{s.title}</h3>
                  <p className="mt-2 text-sm text-gray-300">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Customer reviews */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <SectionTitle label="Testimonials" title="What Our Customers Say" />

          {reviews.length === 0 ? (
            <p className="mt-10 text-center text-gray-500">
              No reviews yet. Rent some gear and be the first to share your experience.
            </p>
          ) : (
            <>
              {/* Average rating */}
              <div className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-600">
                <Stars rating={Number(average)} />
                <span>
                  <strong className="text-[#111111]">{average}</strong> from {reviews.length} review
                  {reviews.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="mt-12 grid gap-5 lg:grid-cols-5 lg:grid-rows-3">
                {/* Featured review */}
                <Reveal
                  key={featuredReview._id}
                  className={`h-full lg:row-span-3 ${others.length ? "lg:col-span-3" : "lg:col-span-5"}`}
                >
                  <figure className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-[#111111] p-8 sm:p-10">
                    {/* Soft orange glow in the corner */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#f28c28]/20 blur-3xl"
                    />

                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className="block font-serif text-8xl leading-none text-[#f28c28]"
                      >
                        “
                      </span>
                      <Stars rating={featuredReview.rating} size="text-xl" />
                      <blockquote className="mt-5 max-w-xl text-lg leading-relaxed text-white sm:text-xl">
                        {featuredReview.comment}
                      </blockquote>
                    </div>

                    <figcaption className="relative mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                      <span className="h-px w-8 bg-[#f28c28]" aria-hidden="true" />
                      <span className="font-semibold tracking-wide text-white">{featuredReview.name}</span>
                    </figcaption>
                  </figure>
                </Reveal>

                {/* Small reviews */}
                {others.map((r, i) => (
                  <Reveal key={r._id} delay={(i + 1) * 0.08} className="h-full lg:col-span-2">
                    <figure className="group flex h-full flex-col rounded-xl border border-gray-200 border-l-4 border-l-[#f28c28] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                      <Stars rating={r.rating} />
                      <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-gray-700">
                        {r.comment}
                      </blockquote>
                      <figcaption className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
                        <span
                          className="h-px w-5 bg-[#f28c28] transition-all duration-300 group-hover:w-8"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-[#111111]">{r.name}</span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 7. Become an owner */}
      <section className="relative overflow-hidden bg-[#111111] py-20">
        {/* Decorative glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f28c28]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#f28c28]/10 blur-3xl" />

        <Reveal className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
          {/* LEFT SIDE */}
          <div>
            <span className="inline-block rounded-full border border-[#f28c28]/40 px-4 py-1 text-sm font-semibold uppercase tracking-wider text-[#f28c28]">
              For Owners
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Own equipment? <span className="text-[#f28c28]">Start earning</span> today.
            </h2>

            <p className="mt-4 max-w-lg text-white/70">
              List your gear for free and reach customers who need it. You set the
              price, we bring the renters.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                "List your equipment for free",
                "You choose the price and rental type",
                "Track bookings and earnings in your dashboard",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-white/90">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f28c28] text-[#111111]">
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                      <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.4 7.4a1 1 0 0 1-1.4 0L3.3 9.5a1 1 0 1 1 1.4-1.4l3.9 3.9 6.7-6.7a1 1 0 0 1 1.4 0z" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/signup"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#f28c28] px-7 py-3 font-bold text-[#111111] transition hover:-translate-y-0.5 hover:bg-[#ff9d3d]"
      >
            
              Become an Owner
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
                <path d="M10.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4L13.6 11H4a1 1 0 1 1 0-2h9.6l-3.3-3.3a1 1 0 0 1 0-1.4z" />
              </svg>
            </Link>
          </div>

          {/* RIGHT SIDE: orange card with 3 stats */}
          <div className="rounded-3xl bg-[#f28c28] p-8 shadow-2xl md:rotate-2">
            <p className="text-sm font-bold uppercase tracking-widest text-[#111111]/70">
              Why owners love GearLoop
            </p>

            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              {[
                { value: "Free", label: "To list" },
                { value: "24/7", label: "Visibility" },
                { value: "100%", label: "Your price" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-[#111111] px-2 py-5">
                  <div className="text-2xl font-extrabold text-[#f28c28]">{s.value}</div>
                  <div className="mt-1 text-xs text-white/70">{s.label}</div>
                </div>
              ))}
            </div>

            <p className="mt-6 text-sm font-medium text-[#111111]/80">
              Sign up, add your equipment, and get booking requests directly.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}