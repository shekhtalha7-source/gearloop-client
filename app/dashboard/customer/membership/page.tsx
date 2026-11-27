
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import MembershipClient from "./MembershipClient";

export default async function MembershipPage({
    searchParams,
}: {
    searchParams: Promise<{ payment?: string }>;
}) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) redirect("/signin");

    const role = (session.user as { role?: string }).role;

    if (role !== "seeker") {
        redirect("/dashboard");
    }

    const { payment } = await searchParams;
    const paymentStatus =
        payment === "success" || payment === "cancelled" ? payment : null;

    return (
        <MembershipClient
            userEmail={session.user.email}
            paymentStatus={paymentStatus}
        />
    );
}