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

export type CurrentUserProfile = {
  role: ApplicationRole;
  displayName: string;
  email: string;
  organisationId: string | null;
  userId: string | null;
  authId: string | null;
};

export async function getCurrentUserProfile(): Promise<CurrentUserProfile> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return {
      role: "PROPERTY_MANAGER",
      displayName: "Guest",
      email: "",
      organisationId: null,
      userId: null,
      authId: null,
    };

    const membership = await prisma.organisationMember.findFirst({
      where: { user: { authId: user.id }, active: true },
      orderBy: { createdAt: "asc" },
      select: {
        role: true,
        organisationId: true,
        user: {
          select: { id: true, authId: true, displayName: true, email: true },
        },
      },
    });

    return {
      role: (membership?.role as ApplicationRole | undefined) ?? "PROPERTY_MANAGER",
      displayName:
        membership?.user.displayName ??
        user.user_metadata?.displayName ??
        user.email?.split("@")[0] ??
        "User",
      email: membership?.user.email ?? user.email ?? "",
      organisationId: membership?.organisationId ?? null,
      userId: membership?.user.id ?? null,
      authId: membership?.user.authId ?? user.id,
    };
  } catch {
    return {
      role: "PROPERTY_MANAGER",
      displayName: "Guest",
      email: "",
      organisationId: null,
      userId: null,
      authId: null,
    };
  }
}

export async function getCurrentRole(): Promise<ApplicationRole> {
  return (await getCurrentUserProfile()).role;
}
