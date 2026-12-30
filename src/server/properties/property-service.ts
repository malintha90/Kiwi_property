import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { createPropertySchema, updatePropertySchema } from "@/server/properties/schemas";

export type PropertyFilters = {
  search?: string;
  status?: "ACTIVE" | "VACANT" | "OCCUPIED" | "UNDER_CONSTRUCTION" | "ARCHIVED";
  propertyType?: "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "UNIT" | "COMMERCIAL" | "OTHER";
};

async function authorisedOrganisation() {
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) throw new Error("ORGANISATION_REQUIRED");
  if (!["OWNER", "ADMIN", "PROPERTY_MANAGER", "LANDLORD"].includes(profile.role)) {
    throw new Error("FORBIDDEN");
  }
  return profile;
}

export async function listProperties(filters: PropertyFilters = {}) {
  const profile = await authorisedOrganisation();
  const where: Prisma.PropertyWhereInput = {
    organisationId: profile.organisationId!,
  };

  if (filters.status) where.status = filters.status;
  if (filters.propertyType) where.propertyType = filters.propertyType;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { addressLine1: { contains: filters.search, mode: "insensitive" } },
      { suburb: { contains: filters.search, mode: "insensitive" } },
      { city: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return prisma.property.findMany({
    where,
    include: {
      units: {
        select: {
          id: true,
          name: true,
          status: true,
          weeklyRentCents: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProperty(propertyId: string) {
  const profile = await authorisedOrganisation();
  return prisma.property.findFirst({
    where: { id: propertyId, organisationId: profile.organisationId! },
    include: {
      units: { orderBy: { name: "asc" } },
    },
  });
}

export async function createProperty(input: unknown) {
  const profile = await authorisedOrganisation();
  if (!profile.userId) throw new Error("USER_REQUIRED");
  const data = createPropertySchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const property = await tx.property.create({
      data: {
        organisationId: profile.organisationId!,
        createdById: profile.userId!,
        name: data.name,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        suburb: data.suburb,
        city: data.city,
        postcode: data.postcode,
        propertyType: data.propertyType,
        status: data.status,
        description: data.description || null,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        parkingSpaces: data.parkingSpaces,
        features: data.features,
        ownerReference: data.ownerReference || null,
        photoUrl: data.photoUrl || null,
        weeklyRentCents: data.weeklyRentCents,
        availableDate: data.availableDate ? new Date(data.availableDate) : null,
      },
    });

    if (data.units.length > 0) {
      await tx.unit.createMany({
        data: data.units.map((unit) => ({
          propertyId: property.id,
          organisationId: profile.organisationId!,
          name: unit.name,
          bedrooms: unit.bedrooms,
          bathrooms: unit.bathrooms,
          parkingSpaces: unit.parkingSpaces,
          weeklyRentCents: unit.weeklyRentCents,
          status: "VACANT",
        })),
      });
    }

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId!,
        action: "property.create",
        outcome: "SUCCESS",
        metadata: { propertyId: property.id },
      },
    });

    return property;
  });
}

export async function updateProperty(propertyId: string, input: unknown) {
  const profile = await authorisedOrganisation();
  if (!profile.userId) throw new Error("USER_REQUIRED");
  const data = updatePropertySchema.parse(input);

  const existing = await prisma.property.findFirst({
    where: { id: propertyId, organisationId: profile.organisationId! },
    include: { units: { select: { status: true } } },
  });
  if (!existing) return null;

  if (
    data.status &&
    (existing.status === "OCCUPIED" ||
      existing.units.some((unit) => unit.status === "OCCUPIED"))
  ) {
    throw new Error("OCCUPIED_STATUS_LOCKED");
  }

  const property = await prisma.$transaction(async (tx) => {
    const updated = await tx.property.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        suburb: data.suburb,
        city: data.city,
        postcode: data.postcode,
        propertyType: data.propertyType,
        description: data.description || null,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        parkingSpaces: data.parkingSpaces,
        features: data.features,
        ownerReference: data.ownerReference || null,
        photoUrl: data.photoUrl || null,
        status: data.status,
        weeklyRentCents: data.weeklyRentCents,
        availableDate: data.availableDate ? new Date(data.availableDate) : null,
      },
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId!,
        action: "property.update",
        outcome: "SUCCESS",
        metadata: { propertyId: propertyId },
      },
    });
    return updated;
  });

  return property;
}

export async function archiveProperty(propertyId: string) {
  const profile = await authorisedOrganisation();
  if (!profile.userId) throw new Error("USER_REQUIRED");

  const existing = await prisma.property.findFirst({
    where: {
      id: propertyId,
      organisationId: profile.organisationId!,
      status: { not: "ARCHIVED" },
    },
    include: { units: { select: { status: true } } },
  });
  if (!existing) return null;
  if (
    existing.status === "OCCUPIED" ||
    existing.units.some((unit) => unit.status === "OCCUPIED")
  ) {
    throw new Error("OCCUPIED_STATUS_LOCKED");
  }

  return prisma.$transaction(async (tx) => {
    const property = await tx.property.update({
      where: { id: existing.id },
      data: { status: "ARCHIVED", archivedAt: new Date() },
    });
    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId!,
        action: "property.archive",
        outcome: "SUCCESS",
        metadata: { propertyId: propertyId },
      },
    });
    return property;
  });
}
