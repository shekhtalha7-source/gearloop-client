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

export default async function HomePage() {
  // If the server is down, show empty lists instead of crashing
  const [featured, reviews] = await Promise.all([
    getFeaturedEquipment().catch(() => []),
    getReviews().catch(() => []),
  ]);

  return (
    <div>
      {/* 1. Banner */}
      <Hero />

      {/* 2. Categories */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionTitle
          label="Categories"
          title="Popular Equipment Categories"
          text="Choose a category and find the right gear for your job."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.07} className="h-full">
              <Link
                href={`/equipment?category=${encodeURIComponent(c.name)}`}
                className="flex h-full items-center gap-4 rounded-lg border bg-white p-6 transition hover:border-[#f28c28] hover:shadow-md"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#f28c28]/15 text-[#f28c28]">
                  <c.icon className="h-7 w-7" />
                </span>
                <span className="text-lg font-bold text-[#111111]">{c.name}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. Featured equipment (6 approved items) */}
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
    {/* Section heading (same as before) */}
    <SectionTitle
      label="Why Choose Us"
      title="Unmatched Reliability for Every Project"
    />

    {/* Cards grid: 1 column on mobile, 2 on tablet, 4 on desktop */}
    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {benefits.map((b, i) => (
        // Reveal fades each card in, one after another
        <Reveal key={b.title} delay={i * 0.08} className="h-full">
          {/* "group" lets the icon and line react when the card is hovered */}
          <div className="group relative flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 transition duration-300 hover:border-[#f28c28] hover:shadow-lg">

            {/* Icon box: light orange normally, solid orange on hover */}
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f28c28]/10 transition-colors duration-300 group-hover:bg-[#f28c28]">
              <b.icon className="h-6 w-6 text-[#f28c28] transition-colors duration-300 group-hover:text-white" />
            </div>

            {/* Title: dark and bold so it is easy to see first */}
            <h3 className="mt-5 text-lg font-bold text-[#111111]">{b.title}</h3>

            {/* Small orange line under the title to separate it from the text */}
            <span className="mt-3 block h-0.5 w-8 bg-[#f28c28]" />

            {/* Description: gray, with relaxed line height for easy reading */}
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{b.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </div>
</section>

      {/* 5. How it works (extra section 1) */}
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

      // Small helper: shows 5 stars, filled ones are orange, the rest are gray
// Why: one place to control stars, so both big and small cards look the same
const Stars = ({ rating, size = "text-base" }: { rating: number; size?: string }) => {
  const safe = Math.min(5, Math.max(0, Math.round(rating))); // keep rating between 0 and 5
  return (
    <p className={`${size} leading-none tracking-wider`} role="img" aria-label={`${safe} out of 5 stars`}>
      <span className="text-[#f28c28]">{"★".repeat(safe)}</span>
      <span className="text-gray-300">{"★".repeat(5 - safe)}</span>
    </p>
  );
};

// Small helper: user photo, or first letter of the name if there is no photo
// Why: avoids a broken image and keeps every card the same height
const Avatar = ({ name, image, dark = false }: { name: string; image?: string; dark?: boolean }) =>
  image ? (
    <img
      src={image}
      alt={name}
      className={`h-10 w-10 rounded-full object-cover ring-2 ${dark ? "ring-white/20" : "ring-[#f28c28]/30"}`}
    />
  ) : (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f28c28] font-bold text-[#111111]">
      {name?.[0]?.toUpperCase()}
    </span>
  );

// ---- Put this inside your page component (where `reviews` is available) ----

// Average rating, used in the small line under the title
// Why: real numbers from real reviews build trust
const average = reviews.length
  ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
  : "0.0";
const [featured, ...others] = reviews.slice(0, 4); // first review is big, next 3 are small

return (
  <>
    {/* 6. Customer reviews */}
    {/* Light gray band so this section feels separate from the white sections around it */}
    <section className="bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <SectionTitle label="Testimonials" title="What Our Customers Say" />

        {reviews.length === 0 ? (
          // Empty state: tells the visitor what to do, not just "nothing here"
          <p className="mt-10 text-center text-gray-500">
            No reviews yet. Rent some gear and be the first to share your experience.
          </p>
        ) : (
          <>
            {/* Average rating line */}
            <div className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-600">
              <Stars rating={Number(average)} />
              <span>
                <strong className="text-[#111111]">{average}</strong> from {reviews.length} review
                {reviews.length > 1 ? "s" : ""}
              </span>
            </div>

            {/* Grid: 1 column on phone, big card left + 3 small cards right on desktop */}
            <div className="mt-12 grid gap-5 lg:grid-cols-5 lg:grid-rows-3">
              {/* Featured review: the one dark card, so the eye lands here first */}
              <Reveal
                key={featured._id}
                className={`h-full lg:row-span-3 ${others.length ? "lg:col-span-3" : "lg:col-span-5"}`}
              >
                <figure className="flex h-full flex-col justify-between rounded-2xl bg-[#111111] p-8 sm:p-10">
                  <div>
                    {/* Big decorative quote mark, hidden from screen readers */}
                    <span aria-hidden="true" className="block font-serif text-7xl leading-none text-[#f28c28]">
                      “
                    </span>
                    <Stars rating={featured.rating} size="text-xl" />
                    {/* max-w keeps the line short so it is easy to read */}
                    <blockquote className="mt-5 max-w-xl text-lg leading-relaxed text-white sm:text-xl">
                      {featured.comment}
                    </blockquote>
                  </div>
                  <figcaption className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                    <Avatar name={featured.name} image={featured.image} dark />
                    <span className="font-semibold text-white">{featured.name}</span>
                  </figcaption>
                </figure>
              </Reveal>

              {/* Small reviews: white cards with an orange line on the left edge */}
              {others.map((r, i) => (
                <Reveal key={r._id} delay={(i + 1) * 0.08} className="h-full lg:col-span-2">
                  <figure className="flex h-full flex-col rounded-xl border border-gray-200 border-l-4 border-l-[#f28c28] bg-white p-5 transition-shadow hover:shadow-md">
                    <Stars rating={r.rating} />
                    {/* line-clamp-4 cuts very long comments so cards stay even */}
                    <blockquote className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-gray-700">
                      {r.comment}
                    </blockquote>
                    <figcaption className="mt-4 flex items-center gap-3">
                      <Avatar name={r.name} image={r.image} />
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
  </>
);

      {/* 7. Become an owner (extra section 2) */}
<section className="relative overflow-hidden bg-[#111111] py-20">
  {/* soft orange glow in the corner, only for decoration */}
  <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f28c28]/20 blur-3xl" />
  {/* second glow in the opposite corner for balance */}
  <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#f28c28]/10 blur-3xl" />

  <Reveal className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
    {/* LEFT SIDE: heading, text, benefits and button */}
    <div>
      {/* small label above the heading */}
      <span className="inline-block rounded-full border border-[#f28c28]/40 px-4 py-1 text-sm font-semibold uppercase tracking-wider text-[#f28c28]">
        For Owners
      </span>

      {/* main heading, the orange word grabs attention */}
      <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">
        Own equipment? <span className="text-[#f28c28]">Start earning</span> today.
      </h2>

      {/* short supporting text */}
      <p className="mt-4 max-w-lg text-white/70">
        List your gear for free and reach customers who need it. You set the
        price, we bring the renters.
      </p>

      {/* three benefits, each with a check icon */}
      <ul className="mt-6 space-y-3">
        {[
          "List your equipment for free",
          "You choose the price and rental type",
          "Track bookings and earnings in your dashboard",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3 text-white/90">
            {/* orange circle with a check mark inside */}
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f28c28] text-[#111111]">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.4 7.4a1 1 0 0 1-1.4 0L3.3 9.5a1 1 0 1 1 1.4-1.4l3.9 3.9 6.7-6.7a1 1 0 0 1 1.4 0z" />
              </svg>
            </span>
            {item}
          </li>
        ))}
      </ul>

      {/* main button: orange, lifts up a little on hover */}
      <Link
        href="/signup"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#f28c28] px-7 py-3 font-bold text-[#111111] transition hover:-translate-y-0.5 hover:bg-[#ff9d3d]"
      >
        Become an Owner
        {/* arrow icon */}
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor">
          <path d="M10.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4L13.6 11H4a1 1 0 1 1 0-2h9.6l-3.3-3.3a1 1 0 0 1 0-1.4z" />
        </svg>
      </Link>
    </div>

    {/* RIGHT SIDE: orange card with 3 simple stats */}
    <div className="rounded-3xl bg-[#f28c28] p-8 shadow-2xl md:rotate-2">
      <p className="text-sm font-bold uppercase tracking-widest text-[#111111]/70">
        Why owners love GearLoop
      </p>

      {/* three stats in a row */}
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

         {/* small note at the bottom of the card */}
    <p className="mt-6 text-sm font-medium text-[#111111]/80">
      Sign up, add your equipment, and get booking requests directly.
    </p>
  </div>
</Reveal>
</section>
</div> 
);
}