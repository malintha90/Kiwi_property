"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/utils/http";
import { useToast } from "@/components/ui/toast";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await postJson("/api/auth/logout", {});
    showToast("Signed out successfully.");
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="mx-3 mb-3 justify-start text-slate-300"
      onClick={handleSignOut}
      loading={loading}
      loadingText="Signing out..."
    >
      <span className="mr-3">↪</span> Sign out
    </Button>
  );
}
