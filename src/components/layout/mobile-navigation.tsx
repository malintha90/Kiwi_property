"use client";

import { useEffect, useState } from "react";
import { SidebarNavigation, type NavigationItem } from "@/components/layout/sidebar-navigation";
import { SignOutButton } from "@/components/layout/sign-out-button";
import Link from "next/link";

type MobileNavigationProps = {
  items: readonly NavigationItem[];
};

export function MobileNavigation({ items }: MobileNavigationProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-9 cursor-pointer place-items-center rounded-lg border border-slate-200 text-lg text-slate-700 lg:hidden"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-navigation"
      >
        ☰
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 cursor-pointer bg-slate-950/40"
            onClick={() => setOpen(false)}
          />
          <aside
            id="mobile-navigation"
            className="absolute left-0 top-0 flex h-full w-[280px] max-w-[85vw] flex-col bg-[#171e44] text-white shadow-2xl"
            aria-label="Mobile navigation"
          >
            <div className="flex h-[72px] items-center justify-between px-5">
              <div className="flex items-center text-lg font-bold">
                <span className="mr-3 grid size-8 place-items-center rounded-md bg-white/10">⌂</span>
                KiwiProperty
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-9 cursor-pointer place-items-center rounded-lg text-xl text-slate-300 hover:bg-white/10"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>
            <SidebarNavigation items={items} onNavigate={() => setOpen(false)} />
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="mx-3 mb-5 flex h-11 items-center rounded-md px-3 text-sm text-slate-300 hover:bg-white/10"
            >
              <span className="mr-3">⚙</span> Settings
            </Link>
            <SignOutButton />
          </aside>
        </div>
      )}
    </>
  );
}
