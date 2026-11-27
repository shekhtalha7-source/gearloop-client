// app/dashboard/layout.tsx
// Dashboard frame: SAME Navbar on top, then sidebar + content + footer below it.

import Link from "next/link"; // link back to the main site
import type { CSSProperties, ReactNode } from "react"; // types
import {
  SidebarProvider, // keeps sidebar open/close state
  SidebarTrigger, // the toggle button (also works on mobile)
  SidebarInset, // the area on the right side of the sidebar
} from "@/components/ui/sidebar";

import Navbar from "@/components/Navbar"; // the same Navbar used on all other pages
import DashboardSidebar from "../components/DashboardSidebar"; // your real sidebar
import DashboardGuard from "../components/DashboardGuard"; // blocks users without login or right role
import Footer from "@/components/Footer"; // site footer

// All sizes live in ONE place. Change a value here and it changes everywhere.
const LAYOUT_STYLE = {
  "--sidebar-width": "16rem", // sidebar width on desktop
  "--sidebar-width-mobile": "18rem", // sidebar width on phones
  "--nav-h": "5.5rem", // height of the Navbar. Measure it in DevTools and put the same value here
} as CSSProperties;

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    // Guard is the outer wrapper, so unauthorized users see nothing inside
    <DashboardGuard>
      {/* Full-screen column: Navbar on top (never scrolls), the rest scrolls below it.
          This also hides the root layout's Navbar and Footer behind, so nothing shows twice. */}
      <div className="fixed inset-0 z-50 flex flex-col bg-background" style={LAYOUT_STYLE}>
        {/* Same Navbar component as the rest of the site */}
        <Navbar />

        {/* Everything below the Navbar scrolls inside this box */}
        <div className="flex-1 overflow-y-auto">
          {/* min-h makes the sidebar area fill the screen below the Navbar */}
          <SidebarProvider className="min-h-[calc(100svh-var(--nav-h))]">
            {/* Sidebar sits NEXT TO SidebarInset, not inside it */}
            <DashboardSidebar />

            {/* min-w-0 stops wide tables and charts from pushing the page sideways */}
            <SidebarInset className="min-w-0">
              {/* Top bar stays visible while scrolling */}
              <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background px-4">
                <SidebarTrigger />
                <span className="font-semibold">GearLoop Dashboard</span>
                <Link href="/" className="ml-auto text-sm underline">
                  Back to site
                </Link>
              </header>

              {/* Each dashboard page shows here; flex-1 pushes the footer to the bottom */}
              <main className="flex-1">{children}</main>

              {/* The ONLY footer on dashboard pages; the sidebar can never cover it */}
              <Footer />
            </SidebarInset>
          </SidebarProvider>
        </div>
      </div>
    </DashboardGuard>
  );
};

export default DashboardLayout; // Next.js needs a default export