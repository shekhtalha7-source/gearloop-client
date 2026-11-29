
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type MembershipData = {
    isPremium: boolean;
    membership: {
        expiresAt: string;
        startedAt: string;
    } | null;
};

type PaymentStatus = "success" | "cancelled" | null;

const API_URL =  (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://gearloop-server-ten.vercel.app'
).replace(/\/$/, '');

async function fetchMembership(email: string): Promise<MembershipData | null> {
    try {
        const response = await fetch(
            `${API_URL}/memberships/${encodeURIComponent(email)}`,
            { cache: "no-store" }
        );
        if (!response.ok) return null;
        return await response.json();
    } catch {
        return null;
    }
}

export default function MembershipClient({
    userEmail,
    paymentStatus,
}: {
    userEmail: string;
    paymentStatus: PaymentStatus;
}) {
    const [membership, setMembership] = useState<MembershipData | null>(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    // প্রথমবার membership লোড
    useEffect(() => {
        let cancelled = false;

        async function load() {
            const data = await fetchMembership(userEmail);
            if (cancelled) return;

            if (data) {
                setMembership(data);
            } else {
                setError("Membership information could not be loaded.");
            }
            setLoading(false);
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [userEmail]);

    // পেমেন্টের পর webhook দেরিতে এলে কয়েকবার রি-চেক
    const isPremium = membership?.isPremium ?? false;

    useEffect(() => {
        if (paymentStatus !== "success" || isPremium) return;

        let tries = 0;
        const timer = setInterval(async () => {
            tries += 1;
            const data = await fetchMembership(userEmail);
            if (data) setMembership(data);
            if (data?.isPremium || tries >= 8) clearInterval(timer);
        }, 2500);

        return () => clearInterval(timer);
    }, [paymentStatus, isPremium, userEmail]);

    async function handlePayment() {
        try {
            setPaying(true);
            setError("");

            const response = await fetch(`${API_URL}/payments/premium/initiate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userEmail }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Payment could not be started");
            }

            if (!data.paymentUrl) {
                throw new Error("Stripe Checkout URL not received");
            }

            window.location.href = data.paymentUrl;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
            setPaying(false);
        }
    }

    if (loading) {
        return (
            <main className="grid min-h-screen place-items-center bg-neutral-950 text-white">
                Loading membership...
            </main>
        );
    }

    const expiresAt = membership?.membership?.expiresAt;

    return (
        <main className="min-h-screen bg-neutral-950 px-4 py-10 text-white">
            <div className="mx-auto max-w-5xl">
                <Link
                    href="/dashboard/seeker"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-neutral-300 transition hover:bg-white/10 hover:text-white"
                >
                    ← Back to Dashboard
                </Link>

                <div className="mt-10 text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
                        HireLoop Membership
                    </p>
                    <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                        Unlock Your Career Potential
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl text-neutral-400">
                        Upgrade your membership and apply for more opportunities
                        without the free application limit.
                    </p>
                </div>

                <div className="mx-auto mt-10 max-w-xl rounded-3xl border border-blue-500/30 bg-gradient-to-b from-blue-950/50 to-neutral-900 p-7 shadow-2xl shadow-blue-950/20 sm:p-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-lg font-bold">HireLoop Premium</p>
                            <p className="mt-1 text-sm text-neutral-400">
                                For serious job seekers
                            </p>
                        </div>
                        <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-400">
                            PREMIUM
                        </span>
                    </div>

                    <div className="my-8">
                        <div className="flex items-end gap-2">
                            <span className="text-5xl font-extrabold">$5</span>
                            <span className="pb-1 text-neutral-400">/ 30 days</span>
                        </div>
                        <p className="mt-2 text-sm text-neutral-500">
                            One-time payment · No automatic renewal
                        </p>
                    </div>

                    <div className="space-y-4 border-y border-white/10 py-6 text-sm text-neutral-300">
                        {[
                            "Unlimited job applications during membership",
                            "30 days of Premium access",
                            "Access to more career opportunities",
                            "Secure Stripe Checkout payment",
                        ].map((feature) => (
                            <div key={feature} className="flex gap-3">
                                <span className="text-blue-400">✓</span>
                                <span>{feature}</span>
                            </div>
                        ))}
                    </div>

                    {paymentStatus === "cancelled" && !isPremium && (
                        <p className="mt-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-center text-sm text-yellow-300">
                            Payment was cancelled. You have not been charged.
                        </p>
                    )}

                    {paymentStatus === "success" && !isPremium && (
                        <p className="mt-6 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-center text-sm text-blue-300">
                            Payment received. Activating your membership...
                        </p>
                    )}

                    {isPremium ? (
                        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                            <p className="font-semibold text-emerald-400">
                                Premium Membership Active
                            </p>
                            {expiresAt && (
                                <p className="mt-2 text-sm text-neutral-300">
                                    Expires on:{" "}
                                    {new Date(expiresAt).toLocaleDateString()}
                                </p>
                            )}
                            <Link
                                href="/browse-jobs"
                                className="mt-4 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-emerald-400"
                            >
                                Browse jobs
                            </Link>
                        </div>
                    ) : (
                        <button
                            onClick={handlePayment}
                            disabled={paying}
                            className="mt-7 w-full rounded-xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {paying ? "Redirecting to Stripe..." : "Upgrade to Premium — $5"}
                        </button>
                    )}

                    {error && (
                        <p className="mt-4 text-center text-sm text-red-400">{error}</p>
                    )}

                    <p className="mt-5 text-center text-xs text-neutral-500">
                        Payments are securely processed by Stripe.
                    </p>
                </div>
            </div>
        </main>
    );
}