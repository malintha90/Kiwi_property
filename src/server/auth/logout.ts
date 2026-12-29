import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function logout() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // The response below still clears the client navigation state.
  }

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store, max-age=0, must-revalidate" } },
  );
}
