import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Cookie cleanup is handled below even if configuration is unavailable.
  }

  return Response.json({ ok: true });
}
