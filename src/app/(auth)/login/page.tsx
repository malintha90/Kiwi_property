"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { postJson, type ApiErrorPayload } from "@/lib/utils/http";
import { useToast } from "@/components/ui/toast";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [registered] = useState(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("registered") === "1",
  );
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const { response, payload } = await postJson<
      { email: FormDataEntryValue | null; password: FormDataEntryValue | null },
      { ok?: boolean } & ApiErrorPayload
    >("/api/auth/login", {
      email: form.get("email"),
      password: form.get("password"),
    });

    setLoading(false);
    if (!response?.ok) {
      const message = payload?.message ?? "Unable to sign in. Please try again.";
      setError(message);
      showToast(message, "error");
      return;
    }

    showToast("Signed in successfully.");
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[38%_62%]">
      <section className="relative hidden overflow-hidden bg-[#1d2b66] text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(37,99,235,.82),rgba(10,23,63,.94)),url('https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center" />
        <div className="relative z-10 px-10 pt-9">
          <div className="flex items-center gap-3 text-xl font-bold">
            <span className="grid size-9 place-items-center rounded-lg bg-white/10 ring-1 ring-white/25">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></svg>
            </span>
            KiwiProperty
          </div>
          <div className="mt-28 max-w-[330px]">
            <h1 className="text-4xl font-bold leading-tight">Property<br />Management<br />for New Zealand</h1>
            <ul className="mt-8 space-y-3 text-base text-white/95">
              <li>✓ Manage your properties</li>
              <li>✓ Track rent and payments</li>
              <li>✓ Handle maintenance requests</li>
              <li>✓ Schedule inspections</li>
              <li>✓ Stay compliant with NZ regulations</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="grid min-h-screen place-items-center bg-[#f4f7fb] px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#272c79] text-white">⌂</div>
            <p className="mt-3 font-bold text-[#272c79]">KiwiProperty</p>
          </div>
          <Card className="rounded-2xl p-7 shadow-[0_16px_45px_rgba(36,48,82,.12)] sm:p-9">
            <h2 className="text-2xl font-bold text-slate-950">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Sign in to your KiwiProperty account</p>
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {registered && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">Account created successfully. Sign in to continue.</p>}
              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <label className="block text-sm font-semibold text-slate-700">
                Email
                <div className="mt-2 flex h-12 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 focus-within:border-[#4f46e5]">
                  <span className="mr-3 text-slate-400">@</span>
                  <input name="email" type="email" required placeholder="you@example.com" className="w-full border-0 bg-transparent text-sm outline-none" />
                </div>
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Password
                <div className="mt-2 flex h-12 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 focus-within:border-[#4f46e5]">
                  <span className="mr-3 text-slate-400">●</span>
                  <input name="password" type={showPassword ? "text" : "password"} required minLength={8} maxLength={72} autoComplete="current-password" className="w-full border-0 bg-transparent text-sm outline-none" />
                  <Button type="button" variant="ghost" size="sm" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="ml-2 h-8 w-8 px-0 text-slate-400">◉</Button>
                </div>
              </label>
              <div className="text-right">
                <Link href="/forgot-password" className="text-sm font-semibold text-[#4f46e5]">Forgot password?</Link>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              <div className="flex items-center gap-3 text-xs text-slate-300"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
              <Button variant="secondary" className="w-full">
                <span className="mr-2 text-lg text-[#4285f4]">G</span> Continue with Google
              </Button>
              <p className="text-center text-sm text-slate-500">Don&apos;t have an account? <Link href="/register" className="font-semibold text-[#4f46e5]">Sign up</Link></p>
            </form>
          </Card>
        </div>
      </section>
    </main>
  );
}
