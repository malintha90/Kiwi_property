import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export type ApplicationRole =
  | "OWNER"
  | "ADMIN"
  | "PROPERTY_MANAGER"
  | "LANDLORD"
  | "TENANT"
  | "CONTRACTOR"
  | "PLATFORM_ADMIN";

export async function getCurrentRole(): Promise<ApplicationRole> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return "PROPERTY_MANAGER";

    const membership = await prisma.organisationMember.findFirst({
      where: { user: { authId: user.id }, active: true },
      orderBy: { createdAt: "asc" },
      select: { role: true },
    });

    return (membership?.role as ApplicationRole | undefined) ?? "PROPERTY_MANAGER";
  } catch {
    return "PROPERTY_MANAGER";
  }
}
