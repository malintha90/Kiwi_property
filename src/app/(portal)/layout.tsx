import Link from "next/link";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { getInitials } from "@/lib/utils/format";
import {
  SidebarNavigation,
  type NavigationItem,
} from "@/components/layout/sidebar-navigation";
import { prisma } from "@/lib/prisma";

export const instant = false;

const landlordNav: readonly NavigationItem[] = [
  ["Dashboard", "/landlord/dashboard", "⌂"],
  ["Properties", "/landlord/properties", "⌂"],
  ["Tenants", "/landlord/tenants", "♙"],
  ["Tenancies", "/landlord/tenancies", "▤"],
  ["Rent & Payments", "/landlord/rent", "$"],
  ["Maintenance", "/landlord/maintenance", "⌁"],
  ["Advertising", "/landlord/advertising", "▣"],
  ["Inspections", "/landlord/inspections", "▣"],
  ["Expenses", "/landlord/expenses", "◫"],
  ["Documents", "/landlord/documents", "▱"],
  ["Reports", "/landlord/reports", "▥"],
];

const tenantNav: readonly NavigationItem[] = [
  ["Dashboard", "/tenant/dashboard", "⌂"],
  ["My Property", "/tenant/property", "⌂"],
  ["My Tenancy", "/tenant/tenancy", "▤"],
  ["Rent", "/tenant/rent", "$"],
  ["Maintenance", "/tenant/maintenance", "⌁"],
  ["Documents", "/tenant/documents", "▱"],
];

const contractorNav: readonly NavigationItem[] = [
  ["Dashboard", "/dashboard", "⌂"],
  ["Invitations", "/contractor/jobs", "♙"],
  ["Jobs", "/contractor/jobs", "⌁"],
  ["Quotes", "/contractor/jobs", "$"],
  ["Invoices", "/contractor/jobs", "$"],
  ["Profile", "/dashboard", "♙"],
];

export default async function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const profile = await getCurrentUserProfile();
  const role = profile.role;
  const unreadNotifications = profile.organisationId
    ? await prisma.notification.count({
        where: {
          organisationId: profile.organisationId,
          readAt: null,
        },
      })
    : 0;
  const initials = getInitials(profile.displayName);
  const roleLabel =
    role === "LANDLORD"
      ? "Landlord"
      : role === "PROPERTY_MANAGER"
        ? "Property Manager"
        : role === "TENANT"
          ? "Tenant"
          : role === "CONTRACTOR"
            ? "Maintenance Contractor"
            : "Member";

  const nav =
    role === "TENANT"
      ? tenantNav
      : role === "CONTRACTOR"
        ? contractorNav
        : landlordNav;
  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[210px] flex-col bg-[#171e44] text-white lg:flex">
        <div className="flex h-[72px] items-center px-5 text-lg font-bold">
          <span className="mr-3 grid size-8 place-items-center rounded-md bg-white/10">⌂</span>
          KiwiProperty
        </div>
        <SidebarNavigation items={nav} />
        <Link href="/settings" className="mx-3 mb-5 flex h-11 items-center rounded-md px-3 text-sm text-slate-300 hover:bg-white/8">
          <span className="mr-3">⚙</span> Settings
        </Link>
        <SignOutButton />
      </aside>
      <header className="fixed left-0 right-0 top-0 z-20 h-[72px] border-b border-slate-200 bg-white lg:left-[210px]">
        <div className="flex h-full items-center justify-between px-5 lg:px-8">
          <button className="grid size-9 place-items-center rounded-lg border border-slate-200 lg:hidden" aria-label="Open menu">☰</button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <button className="relative grid size-9 place-items-center rounded-full hover:bg-slate-100" aria-label={`${unreadNotifications} unread notifications`}>♧{unreadNotifications > 0 && <span className="absolute right-0 top-0 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">{unreadNotifications}</span>}</button>
            <div className="flex items-center gap-2">
              <div className="grid size-9 place-items-center rounded-full bg-[#6255cc] text-xs font-bold text-white">{initials}</div>
              <div className="hidden text-right sm:block"><p className="text-xs font-bold text-slate-800">{profile.displayName}</p><p className="text-[11px] text-slate-500">{roleLabel}</p></div>
              <span className="text-slate-400">⌄</span>
            </div>
          </div>
        </div>
      </header>
      <main className="min-h-screen pt-[72px] lg:ml-[210px]">{children}</main>
    </div>
  );
}
