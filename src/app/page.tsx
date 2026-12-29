import Link from "next/link";

export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7fb] p-6">
      <meta httpEquiv="refresh" content="0; url=/login" />
      <noscript>
        <Link href="/login">Continue to KiwiProperty</Link>
      </noscript>
    </main>
  );
}
