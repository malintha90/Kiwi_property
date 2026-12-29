export default function RegisterPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] p-5">
      <form action="/dashboard" className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 shadow-xl">
        <div className="mb-6">
          <p className="text-sm font-bold text-[#4f46e5]">KiwiProperty</p>
          <h1 className="mt-2 text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Set up your organisation and start managing properties.</p>
        </div>
        <div className="space-y-4">
          <label className="block text-sm font-semibold">Organisation name<input required name="organisation" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="block text-sm font-semibold">Email<input required type="email" name="email" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /></label>
          <label className="block text-sm font-semibold">Password<input required type="password" name="password" className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-3" /></label>
          <button type="submit" className="h-12 w-full rounded-lg bg-[#632ad8] font-semibold text-white">Create account</button>
        </div>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <a href="/login" className="font-semibold text-[#4f46e5]">Sign in</a></p>
      </form>
    </main>
  );
}
