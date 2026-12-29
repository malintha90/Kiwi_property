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
};

export async function getCurrentUserProfile(): Promise<CurrentUserProfile> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return {
      role: "PROPERTY_MANAGER",
      displayName: "Guest",
      email: "",
    };

    const membership = await prisma.organisationMember.findFirst({
      where: { user: { authId: user.id }, active: true },
      orderBy: { createdAt: "asc" },
      select: {
        role: true,
        user: {
          select: { displayName: true, email: true },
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
    };
  } catch {
    return {
      role: "PROPERTY_MANAGER",
      displayName: "Guest",
      email: "",
    };
  }
}

export async function getCurrentRole(): Promise<ApplicationRole> {
  return (await getCurrentUserProfile()).role;
}
