"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  Package,
  PlusCircle,
  CalendarCheck,
  ShieldCheck,
  Heart,
  ClipboardList,
  UserRound,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Menu links for each role
const menus = {
  customer: [
    { name: "Dashboard", url: "/dashboard/customer", icon: LayoutDashboard },
    { name: "My Rentals", url: "/dashboard/customer/rentals", icon: ClipboardList },
    { name: "My Booking", url: "/dashboard/customer/my booking", icon: CalendarCheck },
    { name: "Favorites", url: "/dashboard/customer/favorites", icon: Heart },
    { name: "My Profile", url: "/dashboard/customer/profile", icon: UserRound },
  ],
  owner: [
    { name: "Dashboard", url: "/dashboard/owner", icon: LayoutDashboard },
    { name: "Add Equipment", url: "/dashboard/owner/equipment/new", icon: PlusCircle },
    { name: "My Equipment", url: "/dashboard/owner/equipment", icon: Package },
    { name: "Bookings", url: "/dashboard/owner/bookings", icon: CalendarCheck },
    { name: "My Profile", url: "/dashboard/owner/profile", icon: UserRound },
  ],
    admin: [
    // Overview page (we created this)
    { name: "Dashboard", url: "/dashboard/admin", icon: LayoutDashboard },
    // Approve or reject equipment
    { name: "Equipment Approval", url: "/dashboard/admin/equipment", icon: ShieldCheck },
    // FIX: your folder is "user" (singular), not "users"
    { name: "Users", url: "/dashboard/admin/user", icon: Users },
    // FIX: we created "bookings", there is no "rentals" folder
    { name: "All Bookings", url: "/dashboard/admin/bookings", icon: CalendarCheck },
    // Admin profile page
    { name: "My Profile", url: "/dashboard/admin/profile", icon: UserRound },
  ],
};

export default function DashboardSidebar() {
  const pathname = usePathname();

  // Pick the menu from the URL
  const role = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/owner")
    ? "owner"
    : "customer";

  const currentMenu = menus[role];

  // Only the longest matching link is active
  const activeUrl = currentMenu
    .filter((i) => pathname === i.url || pathname.startsWith(i.url + "/"))
    .sort((a, b) => b.url.length - a.url.length)[0]?.url;

  return (
    <Sidebar>
      <SidebarHeader>
        <h2 className="px-4 py-3 text-2xl font-bold">GearLoop</h2>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {role.charAt(0).toUpperCase() + role.slice(1)} Menu
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {currentMenu.map((item) => {
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      isActive={item.url === activeUrl}
                    >
                      <Icon />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <p className="px-4 py-3 text-sm text-muted-foreground">GearLoop Dashboard</p>
      </SidebarFooter>
    </Sidebar>
  );
}