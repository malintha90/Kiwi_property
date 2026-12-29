import { getCurrentRole } from "@/server/auth/current-role";

export type DashboardKind = "LANDLORD" | "TENANT" | "CONTRACTOR";

export async function getDashboardData(): Promise<{ kind: DashboardKind }> {
  const role = await getCurrentRole();

  if (role === "TENANT") return { kind: "TENANT" };
  if (role === "CONTRACTOR") return { kind: "CONTRACTOR" };
  return { kind: "LANDLORD" };
}
