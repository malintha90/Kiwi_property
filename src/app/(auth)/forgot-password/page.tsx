"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email") }),
    }).catch(() => null);

    setLoading(false);
    const payload = await response?.json().catch(() => null);
    if (!response?.ok) {
      const message = payload?.message ?? "Unable to send the reset link.";
      setError(message);
      showToast(message, "error");
      return;
    }
    setMessage(payload.message);
    showToast("Password reset link sent.");
    event.currentTarget.reset();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5">
      <Card className="w-full max-w-md p-8">
        <p className="text-sm font-bold text-[#4f46e5]">KiwiProperty</p>
        <h1 className="mt-2 text-2xl font-bold">Forgot password</h1>
        <p className="mt-1 text-sm text-slate-500">Enter your email and we&apos;ll send you a reset link.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
          <label className="block text-sm font-semibold">
            Email
            <input required type="email" name="email" autoComplete="email" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" />
          </label>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</Button>
        </form>
        <p className="mt-5 text-center text-sm"><Link href="/login" className="font-semibold text-[#4f46e5]">Back to sign in</Link></p>
      </Card>
    </main>
  );
}
