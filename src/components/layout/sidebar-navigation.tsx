"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavigationItem = readonly [label: string, href: string, icon: string];

export function SidebarNavigation({
  items,
  onNavigate,
}: {
  items: readonly NavigationItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
      {items.map(([label, href, icon]) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={label}
            href={href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-10 items-center rounded-md px-3 text-sm transition ${
              isActive
                ? "bg-[#4258c8] text-white"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            <span className="mr-3 w-5 text-center" aria-hidden="true">{icon}</span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
