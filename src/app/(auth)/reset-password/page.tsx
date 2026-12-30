"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function ResetPasswordPage() {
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
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");

    if (password !== confirmation) {
      setLoading(false);
      setError("Passwords do not match.");
      showToast("Passwords do not match.", "error");
      return;
    }

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);

    setLoading(false);
    const payload = await response?.json().catch(() => null);
    if (!response?.ok) {
      const message = payload?.message ?? "Unable to reset your password.";
      setError(message);
      showToast(message, "error");
      return;
    }
    setMessage(payload.message);
    showToast("Password updated successfully.");
    event.currentTarget.reset();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5">
      <Card className="w-full max-w-md p-8">
        <p className="text-sm font-bold text-[#4f46e5]">KiwiProperty</p>
        <h1 className="mt-2 text-2xl font-bold">Reset password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
          <label className="block text-sm font-semibold">New password<input required type="password" minLength={8} maxLength={72} name="password" autoComplete="new-password" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="block text-sm font-semibold">Confirm password<input required type="password" minLength={8} maxLength={72} name="confirmation" autoComplete="new-password" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /></label>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Updating..." : "Update password"}</Button>
        </form>
      </Card>
    </main>
  );
}
