import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "sonner";
import PendingRoleHandler from "@/components/PendingRoleHandler";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const fontMono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
});

export const metadata: Metadata = {
    title: "GearLoop | Rent Any Gear, Anytime",
    description: "Rent construction, photography, vehicle and event equipment.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
        >
            <body className="flex min-h-screen flex-col">

                <ThemeProvider>
                    <Navbar />
                    <main className="flex-1">{children}</main>
                    <Footer />
                    {/* Shows toast messages (sonner) on every page */}
  <Toaster richColors position="top-right" />
                </ThemeProvider>
                <PendingRoleHandler />
            </body>
        </html>
    );
}