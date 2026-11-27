// app/api/token/route.ts
// Gives the logged-in user a 1-hour JWT. The Express server trusts it.
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    // The secret must be the same as in the server .env
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("JWT_SECRET is missing in .env.local");
      return NextResponse.json({ message: "Server setup error" }, { status: 500 });
    }

    // Who is logged in? (reads the Better Auth cookie)
    const session = await auth.api.getSession({ headers: await headers() });

    // Guests get 401. This is normal, not an error.
    if (!session?.user?.email) {
      return NextResponse.json({ message: "Not logged in" }, { status: 401 });
    }

    // Only the email goes in the token. The role is checked in the database.
    const token = jwt.sign({ email: session.user.email }, secret, { expiresIn: "1h" });

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Token route error:", error);
    return NextResponse.json({ message: "Failed to create token" }, { status: 500 });
  }
}