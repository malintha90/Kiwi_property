import { getCurrentRole } from "@/server/auth/current-role";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { prisma } from "@/lib/prisma";

export type DashboardKind = "LANDLORD" | "TENANT" | "CONTRACTOR";

export type LandlordDashboardData = {
  kind: "LANDLORD";
  totalProperties: number;
  occupiedProperties: number;
  vacantProperties: number;
  activeTenants: number;
};

export type DashboardData =
  | LandlordDashboardData
  | { kind: "TENANT" }
  | { kind: "CONTRACTOR" };

export async function getDashboardData(): Promise<DashboardData> {
  const role = await getCurrentRole();
  const profile = await getCurrentUserProfile();

  if (role === "TENANT") return { kind: "TENANT" };
  if (role === "CONTRACTOR") return { kind: "CONTRACTOR" };

  if (!profile.organisationId) {
    return {
      kind: "LANDLORD",
      totalProperties: 0,
      occupiedProperties: 0,
      vacantProperties: 0,
      activeTenants: 0,
    };
  }

  const [totalProperties, occupiedProperties, vacantProperties] = await Promise.all([
    prisma.property.count({
      where: {
        organisationId: profile.organisationId,
        status: { not: "ARCHIVED" },
      },
    }),
    prisma.property.count({
      where: { organisationId: profile.organisationId, status: "OCCUPIED" },
    }),
    prisma.property.count({
      where: { organisationId: profile.organisationId, status: "VACANT" },
    }),
  ]);

  return {
    kind: "LANDLORD",
    totalProperties,
    occupiedProperties,
    vacantProperties,
    activeTenants: 0,
  };
}
