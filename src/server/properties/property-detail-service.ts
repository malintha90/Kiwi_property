import { prisma } from "@/lib/prisma";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import {
  contractorSchema,
  documentSchema,
  maintenanceSchema,
  rentChargeSchema,
  tenancySchema,
  tenantSchema,
} from "@/server/properties/detail-schemas";

async function organisationContext() {
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId) throw new Error("ORGANISATION_REQUIRED");
  return profile;
}

async function authorisedProperty(propertyId: string) {
  const profile = await organisationContext();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, organisationId: profile.organisationId! },
  });
  if (!property) throw new Error("NOT_FOUND");
  return { profile, property };
}

export async function getPropertyDetail(propertyId: string) {
  const profile = await organisationContext();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, organisationId: profile.organisationId! },
    include: {
      units: { orderBy: { name: "asc" } },
      tenancies: {
        include: {
          parties: {
            include: { tenant: true },
          },
          rentCharges: {
            orderBy: { dueDate: "desc" },
            take: 20,
          },
        },
        orderBy: { startDate: "desc" },
      },
      maintenanceRequests: {
        include: {
          quotes: {
            include: {
              contractorOrganisation: {
                select: { id: true, name: true },
              },
            },
            orderBy: { createdAt: "desc" },
          },
          completions: { orderBy: { createdAt: "desc" } },
          invoices: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
      documents: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!property) throw new Error("NOT_FOUND");

  const contractors = await prisma.contractor.findMany({
    where: { organisationId: profile.organisationId!, status: { not: "INACTIVE" } },
    orderBy: { businessName: "asc" },
  });

  const tenants = await prisma.tenant.findMany({
    where: { organisationId: profile.organisationId!, status: { not: "ARCHIVED" } },
    include: {
      tenancies: {
        include: {
          tenancy: {
            select: { propertyId: true, status: true },
          },
        },
      },
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const tenantsWithAssignment = tenants.map((tenant) => ({
    ...tenant,
    assignedToProperty: tenant.tenancies.some(
      ({ tenancy }) =>
        tenancy.propertyId === propertyId &&
        tenancy.status !== "ENDED" &&
        tenancy.status !== "CANCELLED",
    ),
  }));

  const activityRows = await prisma.auditLog.findMany({
    where: {
      organisationId: profile.organisationId!,
      OR: [
        { action: { startsWith: "property." } },
        { action: { startsWith: "tenant." } },
        { action: { startsWith: "tenancy." } },
        { action: { startsWith: "rent." } },
        { action: { startsWith: "maintenance." } },
        { action: { startsWith: "contractor." } },
        { action: { startsWith: "document." } },
      ],
    },
    include: { actor: { select: { displayName: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const activity = activityRows.filter((item) => {
    const metadata = item.metadata as { propertyId?: string } | null;
    return metadata?.propertyId === propertyId;
  }).slice(0, 50);

  return { property, contractors, tenants: tenantsWithAssignment, activity };
}

export async function createTenant(propertyId: string, input: unknown) {
  const { profile } = await authorisedProperty(propertyId);
  const data = tenantSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.upsert({
      where: {
        organisationId_email: {
          organisationId: profile.organisationId!,
          email: data.email,
        },
      },
      create: {
        organisationId: profile.organisationId!,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
      },
      update: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || null,
        status: "ACTIVE",
      },
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId,
        action: "tenant.create",
        outcome: "SUCCESS",
        metadata: { propertyId, tenantId: tenant.id },
      },
    });

    return tenant;
  });
}

export async function removeTenant(propertyId: string, tenantId: string) {
  const { profile } = await authorisedProperty(propertyId);

  return prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.findFirst({
      where: {
        id: tenantId,
        organisationId: profile.organisationId!,
      },
      include: {
        tenancies: {
          include: {
            tenancy: {
              select: {
                propertyId: true,
                status: true,
              },
            },
          },
        },
      },
    });
    if (!tenant) throw new Error("TENANT_NOT_FOUND");

    const assignedToProperty = tenant.tenancies.some(
      ({ tenancy }) =>
        tenancy.propertyId === propertyId &&
        tenancy.status !== "ENDED" &&
        tenancy.status !== "CANCELLED",
    );
    if (assignedToProperty) throw new Error("TENANT_ASSIGNED");

    await tx.tenant.update({
      where: { id: tenant.id },
      data: { status: "ARCHIVED" },
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId,
        action: "tenant.remove",
        outcome: "SUCCESS",
        metadata: { propertyId, tenantId: tenant.id },
      },
    });

    return tenant;
  });
}

export async function createTenancy(propertyId: string, input: unknown) {
  const { profile, property } = await authorisedProperty(propertyId);
  const data = tenancySchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const tenants = await tx.tenant.findMany({
      where: {
        id: { in: data.tenantIds },
        organisationId: profile.organisationId!,
        status: { not: "ARCHIVED" },
      },
    });
    if (tenants.length !== data.tenantIds.length) {
      throw new Error("TENANT_NOT_FOUND");
    }

    if (data.unitId) {
      const unit = await tx.unit.findFirst({
        where: {
          id: data.unitId,
          organisationId: profile.organisationId!,
          propertyId: property.id,
        },
      });
      if (!unit) throw new Error("UNIT_NOT_FOUND");
    }

    const tenancy = await tx.tenancy.create({
      data: {
        organisationId: profile.organisationId!,
        propertyId: property.id,
        unitId: data.unitId || null,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        rentCents: data.rentCents,
        frequency: data.frequency,
        bondCents: data.bondCents,
        agreementUrl: data.agreementUrl || null,
        status: "ACTIVE",
      },
    });

    await tx.tenancyTenant.createMany({
      data: data.tenantIds.map((tenantId, index) => ({
        tenancyId: tenancy.id,
        tenantId,
        isPrimary: index === 0,
      })),
    });

    if (data.unitId) {
      await tx.unit.update({
        where: { id: data.unitId },
        data: { status: "OCCUPIED" },
      });
    }

    await tx.property.update({
      where: { id: property.id },
      data: { status: "OCCUPIED" },
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId,
        action: "tenancy.create",
        outcome: "SUCCESS",
        metadata: { propertyId, tenancyId: tenancy.id },
      },
    });

    return tenancy;
  });
}

export async function createRentCharge(propertyId: string, input: unknown) {
  const { profile } = await authorisedProperty(propertyId);
  const data = rentChargeSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const tenancy = await tx.tenancy.findFirst({
      where: {
        id: data.tenancyId,
        organisationId: profile.organisationId!,
        propertyId,
      },
    });
    if (!tenancy) throw new Error("TENANCY_NOT_FOUND");

    const charge = await tx.rentCharge.create({
      data: {
        organisationId: profile.organisationId!,
        tenancyId: tenancy.id,
        dueDate: new Date(data.dueDate),
        amountCents: data.amountCents,
        description: data.description || null,
      },
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId,
        action: "rent.charge_create",
        outcome: "SUCCESS",
        metadata: { propertyId, tenancyId: tenancy.id, chargeId: charge.id },
      },
    });

    return charge;
  });
}

export async function createMaintenance(propertyId: string, input: unknown) {
  const { profile } = await authorisedProperty(propertyId);
  const data = maintenanceSchema.parse(input);

  const request = await prisma.maintenanceRequest.create({
    data: {
      organisationId: profile.organisationId!,
      propertyId,
      unitId: data.unitId || null,
      category: data.category,
      urgency: data.urgency,
      description: data.description,
      accessNotes: data.accessNotes || null,
      imageUrls: data.imageUrls,
      status: "REPORTED",
    },
  });

  await prisma.auditLog.create({
    data: {
      organisationId: profile.organisationId!,
      actorId: profile.userId,
      action: "maintenance.report",
      outcome: "SUCCESS",
      metadata: { propertyId, requestId: request.id },
    },
  });

  return request;
}

export async function createContractor(propertyId: string, input: unknown) {
  const { profile } = await authorisedProperty(propertyId);
  const data = contractorSchema.parse(input);

  const contractor = await prisma.contractor.create({
    data: {
      organisationId: profile.organisationId!,
      businessName: data.businessName,
      categories: data.categories,
      contactName: data.contactName || null,
      email: data.email || null,
      phone: data.phone || null,
      nzbn: data.nzbn || null,
      gstRegistered: data.gstRegistered,
      status: "INVITED",
    },
  });

  await prisma.auditLog.create({
    data: {
      organisationId: profile.organisationId!,
      actorId: profile.userId,
      action: "contractor.invite",
      outcome: "SUCCESS",
      metadata: { propertyId, contractorId: contractor.id },
    },
  });

  return contractor;
}

export async function createDocument(propertyId: string, input: unknown) {
  const { profile } = await authorisedProperty(propertyId);
  const data = documentSchema.parse(input);

  const document = await prisma.propertyDocument.create({
    data: {
      organisationId: profile.organisationId!,
      propertyId,
      name: data.name,
      category: data.category,
      fileUrl: data.fileUrl,
      fileType: data.fileType,
      fileSize: data.fileSize,
    },
  });

  await prisma.auditLog.create({
    data: {
      organisationId: profile.organisationId!,
      actorId: profile.userId,
      action: "document.upload",
      outcome: "SUCCESS",
      metadata: { propertyId, documentId: document.id },
    },
  });

  return document;
}
