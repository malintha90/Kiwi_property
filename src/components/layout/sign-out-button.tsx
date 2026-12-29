"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="mx-3 mb-3 justify-start text-slate-300"
      onClick={handleSignOut}
    >
      <span className="mr-3">↪</span> Sign out
    </Button>
  );
}
