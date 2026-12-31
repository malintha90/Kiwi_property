"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { postJson, type ApiErrorPayload } from "@/lib/utils/http";
import { useToast } from "@/components/ui/toast";
import { MAINTENANCE_CATEGORIES } from "@/constants/maintenance-categories";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [accountType, setAccountType] = useState("");
  const { showToast } = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});
    setLoading(true);
    const form = new FormData(event.currentTarget);

    const { response, payload } = await postJson<
      {
        organisationName: FormDataEntryValue | null;
        displayName: FormDataEntryValue | null;
        email: FormDataEntryValue | null;
        password: FormDataEntryValue | null;
        accountType: FormDataEntryValue | null;
        categories: FormDataEntryValue[];
      },
      { ok?: boolean; message?: string } & ApiErrorPayload
    >("/api/auth/register", {
      organisationName: form.get("organisation"),
      displayName: form.get("displayName"),
      email: form.get("email"),
      password: form.get("password"),
      accountType: form.get("accountType"),
      categories: form.getAll("categories").map((value) => String(value)),
    });

    setLoading(false);
    if (!response?.ok) {
      const message = payload?.message ?? "Unable to create account.";
      setError(message);
      showToast(message, "error");
      setFieldErrors(payload?.fieldErrors ?? {});
      return;
    }
    const message = payload?.message ?? "Account created.";
    setSuccess(message);
    showToast("Account created successfully.");
    event.currentTarget.reset();
    window.location.replace("/login?registered=1");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5">
      <Card className="w-full max-w-md p-8">
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <p className="text-sm font-bold text-[#4f46e5]">KiwiProperty</p>
            <h1 className="mt-2 text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-slate-500">Set up your organisation and start managing properties.</p>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{success}</p>}
          <div className="space-y-4">
            <label className="block text-sm font-semibold">Full name<input required name="displayName" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" />{fieldErrors.displayName && <span className="mt-1 block text-xs font-normal text-red-600">{fieldErrors.displayName}</span>}</label>
            <label className="block text-sm font-semibold">Organisation name<input required name="organisation" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" />{fieldErrors.organisationName && <span className="mt-1 block text-xs font-normal text-red-600">{fieldErrors.organisationName}</span>}</label>
            <label className="block text-sm font-semibold">Account type
              <select required name="accountType" value={accountType} onChange={(event) => setAccountType(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-slate-200 bg-white px-3">
                <option value="" disabled>Select account type</option>
                <option value="LANDLORD">Landlord</option>
                <option value="PROPERTY_MANAGER">Property manager</option>
                <option value="TENANT">Tenant</option>
                <option value="CONTRACTOR">Maintenance / contractor company</option>
              </select>
              {fieldErrors.accountType && <span className="mt-1 block text-xs font-normal text-red-600">{fieldErrors.accountType}</span>}
            </label>
            {accountType === "CONTRACTOR" && (
              <fieldset className="rounded-lg border border-slate-200 p-3">
                <legend className="text-sm font-semibold">Maintenance categories</legend>
                <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">
                  {MAINTENANCE_CATEGORIES.map((category) => (
                    <label key={category} className="flex items-center gap-2 text-sm font-normal text-slate-700">
                      <input type="checkbox" name="categories" value={category} />
                      {category}
                    </label>
                  ))}
                </div>
                {fieldErrors.categories && (
                  <span className="mt-2 block text-xs font-normal text-red-600">{fieldErrors.categories}</span>
                )}
              </fieldset>
            )}
            <label className="block text-sm font-semibold">Email<input required type="email" name="email" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" />{fieldErrors.email && <span className="mt-1 block text-xs font-normal text-red-600">{fieldErrors.email}</span>}</label>
            <label className="block text-sm font-semibold">Password<input required type="password" name="password" minLength={8} maxLength={72} autoComplete="new-password" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /><span className="mt-1 block text-xs font-normal text-slate-500">Use at least 8 characters.</span>{fieldErrors.password && <span className="mt-1 block text-xs font-normal text-red-600">{fieldErrors.password}</span>}</label>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating account..." : "Create account"}</Button>
          </div>
          <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-semibold text-[#4f46e5]">Sign in</Link></p>
        </form>
      </Card>
    </main>
  );
}
