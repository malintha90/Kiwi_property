export default function LoginPage() {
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
          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-[0_16px_45px_rgba(36,48,82,.12)] sm:p-9">
            <h2 className="text-2xl font-bold text-slate-950">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Sign in to your KiwiProperty account</p>
            <form action="/dashboard" className="mt-7 space-y-5">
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
                  <input name="password" type="password" required defaultValue="password" className="w-full border-0 bg-transparent text-sm outline-none" />
                  <button type="button" aria-label="Show password" className="ml-2 text-slate-400">◉</button>
                </div>
              </label>
              <div className="text-right">
                <button type="button" className="text-sm font-semibold text-[#4f46e5]">Forgot password?</button>
              </div>
              <button type="submit" className="h-12 w-full rounded-lg bg-[#632ad8] font-semibold text-white shadow-[0_8px_18px_rgba(99,42,216,.22)] transition hover:bg-[#5422c1]">
                Sign In
              </button>
              <div className="flex items-center gap-3 text-xs text-slate-300"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
              <button type="button" className="h-12 w-full rounded-lg border border-slate-200 font-semibold text-slate-700 shadow-sm">
                <span className="mr-2 text-lg text-[#4285f4]">G</span> Continue with Google
              </button>
              <p className="text-center text-sm text-slate-500">Don&apos;t have an account? <a href="/register" className="font-semibold text-[#4f46e5]">Sign up</a></p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
