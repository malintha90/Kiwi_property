import { prisma } from "@/lib/prisma";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import {
  completionSchema,
  invoicePaymentSchema,
  quoteSchema,
} from "@/server/properties/detail-schemas";

async function profileForOrganisation() {
  const profile = await getCurrentUserProfile();
  if (!profile.organisationId || !profile.userId) {
    throw new Error("ORGANISATION_REQUIRED");
  }
  return profile;
}

function isLandlordRole(role: string) {
  return role === "OWNER" || role === "ADMIN" || role === "LANDLORD" || role === "PROPERTY_MANAGER";
}

export async function getContractorJobs() {
  const profile = await profileForOrganisation();
  if (profile.role !== "CONTRACTOR") throw new Error("FORBIDDEN");

  const membership = await prisma.organisationMember.findFirst({
    where: {
      organisationId: profile.organisationId!,
      userId: profile.userId!,
      active: true,
    },
  });
  if (!membership) throw new Error("FORBIDDEN");

  return prisma.maintenanceRequest.findMany({
    where: {
      category: { in: membership.categories },
      status: { notIn: ["REJECTED", "CANCELLED"] },
    },
    include: {
      property: { select: { id: true, name: true, addressLine1: true, suburb: true, city: true } },
      quotes: {
        where: { contractorOrganisationId: profile.organisationId! },
      },
      completions: {
        where: { contractorOrganisationId: profile.organisationId! },
      },
      invoices: {
        where: { contractorOrganisationId: profile.organisationId! },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getContractorJob(maintenanceRequestId: string) {
  const profile = await profileForOrganisation();
  if (profile.role !== "CONTRACTOR") throw new Error("FORBIDDEN");

  const membership = await prisma.organisationMember.findFirst({
    where: {
      organisationId: profile.organisationId!,
      userId: profile.userId!,
      active: true,
    },
  });
  if (!membership) throw new Error("FORBIDDEN");

  const job = await prisma.maintenanceRequest.findFirst({
    where: {
      id: maintenanceRequestId,
      category: { in: membership.categories },
      status: { notIn: ["REJECTED", "CANCELLED"] },
    },
    include: {
      property: {
        select: {
          id: true,
          name: true,
          addressLine1: true,
          suburb: true,
          city: true,
        },
      },
      quotes: {
        where: { contractorOrganisationId: profile.organisationId! },
      },
      completions: {
        where: { contractorOrganisationId: profile.organisationId! },
        orderBy: { createdAt: "desc" },
      },
      invoices: {
        where: { contractorOrganisationId: profile.organisationId! },
      },
    },
  });
  if (!job) throw new Error("NOT_FOUND");
  return job;
}

export async function getLandlordMaintenanceWorkflow() {
  const profile = await profileForOrganisation();
  if (!isLandlordRole(profile.role)) throw new Error("FORBIDDEN");

  return prisma.maintenanceRequest.findMany({
    where: { organisationId: profile.organisationId! },
    include: {
      property: { select: { id: true, name: true, addressLine1: true } },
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
  });
}

export async function createMaintenanceQuote(maintenanceRequestId: string, input: unknown) {
  const profile = await profileForOrganisation();
  if (profile.role !== "CONTRACTOR") throw new Error("FORBIDDEN");

  const membership = await prisma.organisationMember.findFirst({
    where: {
      organisationId: profile.organisationId!,
      userId: profile.userId!,
      active: true,
    },
  });
  if (!membership) throw new Error("FORBIDDEN");

  const request = await prisma.maintenanceRequest.findUnique({
    where: { id: maintenanceRequestId },
  });
  if (!request) throw new Error("NOT_FOUND");
  if (!membership.categories.includes(request.category)) throw new Error("CATEGORY_MISMATCH");
  if (request.status === "COMPLETED" || request.status === "CANCELLED" || request.status === "REJECTED") {
    throw new Error("REQUEST_CLOSED");
  }

  const data = quoteSchema.parse(input);
  const quote = await prisma.maintenanceQuote.upsert({
    where: {
      maintenanceRequestId_contractorOrganisationId: {
        maintenanceRequestId,
        contractorOrganisationId: profile.organisationId!,
      },
    },
    create: {
      maintenanceRequestId,
      contractorOrganisationId: profile.organisationId!,
      contractorUserId: profile.userId!,
      amountCents: data.amountCents,
      gstCents: data.gstCents,
      description: data.description,
      estimatedStartAt: data.estimatedStartAt ? new Date(data.estimatedStartAt) : null,
      estimatedDuration: data.estimatedDuration || null,
      quoteFileStoragePath: data.quoteFileStoragePath || null,
      quoteFileName: data.quoteFileName || null,
    },
    update: {
      contractorUserId: profile.userId!,
      amountCents: data.amountCents,
      gstCents: data.gstCents,
      description: data.description,
      estimatedStartAt: data.estimatedStartAt ? new Date(data.estimatedStartAt) : null,
      estimatedDuration: data.estimatedDuration || null,
      quoteFileStoragePath: data.quoteFileStoragePath || null,
      quoteFileName: data.quoteFileName || null,
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      organisationId: request.organisationId,
      type: "QUOTE_RECEIVED",
      title: "New maintenance quotation",
      message: `A contractor submitted a $${((quote.amountCents + quote.gstCents) / 100).toFixed(2)} quotation.`,
      link: `/landlord/properties/${request.propertyId}?tab=maintenance`,
    },
  });

  return quote;
}

export async function acceptMaintenanceQuote(maintenanceRequestId: string, quoteId: string) {
  const profile = await profileForOrganisation();
  if (!isLandlordRole(profile.role)) throw new Error("FORBIDDEN");

  return prisma.$transaction(async (tx) => {
    const request = await tx.maintenanceRequest.findFirst({
      where: { id: maintenanceRequestId, organisationId: profile.organisationId! },
    });
    if (!request) throw new Error("NOT_FOUND");

    const quote = await tx.maintenanceQuote.findFirst({
      where: { id: quoteId, maintenanceRequestId, status: "PENDING" },
    });
    if (!quote) throw new Error("QUOTE_NOT_FOUND");

    await tx.maintenanceQuote.update({
      where: { id: quoteId },
      data: { status: "ACCEPTED" },
    });
    const rejectedQuotes = await tx.maintenanceQuote.findMany({
      where: {
        maintenanceRequestId,
        id: { not: quoteId },
        status: "PENDING",
      },
      select: { id: true, contractorOrganisationId: true },
    });
    await tx.maintenanceQuote.updateMany({
      where: {
        maintenanceRequestId,
        id: { not: quoteId },
        status: "PENDING",
      },
      data: { status: "REJECTED" },
    });
    await tx.maintenanceRequest.update({
      where: { id: maintenanceRequestId },
      data: { status: "JOB_CREATED" },
    });

    await tx.notification.createMany({
      data: [
        {
          organisationId: quote.contractorOrganisationId,
          type: "QUOTE_ACCEPTED",
          title: "Quotation accepted",
          message: "The landlord accepted your quotation. The job is now ready.",
          link: "/contractor/jobs",
        },
        ...rejectedQuotes.map((rejected) => ({
          organisationId: rejected.contractorOrganisationId,
          type: "QUOTE_REJECTED" as const,
          title: "Quotation rejected",
          message: "Another quotation was accepted for this maintenance job.",
          link: "/contractor/jobs",
        })),
      ],
    });

    await tx.auditLog.create({
      data: {
        organisationId: profile.organisationId!,
        actorId: profile.userId,
        action: "maintenance.quote_accept",
        outcome: "SUCCESS",
        metadata: { maintenanceRequestId, quoteId },
      },
    });

    return quote;
  });
}

export async function submitMaintenanceCompletion(maintenanceRequestId: string, input: unknown) {
  const profile = await profileForOrganisation();
  if (profile.role !== "CONTRACTOR") throw new Error("FORBIDDEN");

  const data = completionSchema.parse(input);
  const request = await prisma.maintenanceRequest.findUnique({
    where: { id: maintenanceRequestId },
  });
  if (!request) throw new Error("NOT_FOUND");

  return prisma.$transaction(async (tx) => {
    const quote = await tx.maintenanceQuote.findFirst({
      where: {
        id: data.quoteId,
        maintenanceRequestId,
        contractorOrganisationId: profile.organisationId!,
        status: "ACCEPTED",
      },
    });
    if (!quote) throw new Error("QUOTE_NOT_ACCEPTED");

    const completion = await tx.maintenanceCompletion.upsert({
      where: {
        maintenanceRequestId_quoteId: { maintenanceRequestId, quoteId: data.quoteId },
      },
      create: {
        maintenanceRequestId,
        quoteId: data.quoteId,
        contractorOrganisationId: profile.organisationId!,
        description: data.description,
        completedAt: new Date(data.completedAt),
        imageUrls: data.imageUrls,
        invoiceFileUrl: data.invoiceFileUrl || null,
        invoiceNumber: data.invoiceNumber || null,
      },
      update: {
        description: data.description,
        completedAt: new Date(data.completedAt),
        imageUrls: data.imageUrls,
        invoiceFileUrl: data.invoiceFileUrl || null,
        invoiceNumber: data.invoiceNumber || null,
        status: "SUBMITTED",
      },
    });

    await tx.notification.create({
      data: {
        organisationId: request.organisationId,
        type: "JOB_COMPLETION_SUBMITTED",
        title: "Job completion submitted",
        message: "The contractor submitted completion details and evidence.",
        link: `/landlord/properties/${request.propertyId}?tab=maintenance`,
      },
    });

    return completion;
  });
}

export async function approveMaintenanceCompletion(maintenanceRequestId: string, completionId: string) {
  const profile = await profileForOrganisation();
  if (!isLandlordRole(profile.role)) throw new Error("FORBIDDEN");

  return prisma.$transaction(async (tx) => {
    const request = await tx.maintenanceRequest.findFirst({
      where: { id: maintenanceRequestId, organisationId: profile.organisationId! },
    });
    if (!request) throw new Error("NOT_FOUND");

    const completion = await tx.maintenanceCompletion.findFirst({
      where: { id: completionId, maintenanceRequestId, status: "SUBMITTED" },
      include: { quote: true },
    });
    if (!completion) throw new Error("COMPLETION_NOT_FOUND");

    await tx.maintenanceCompletion.update({
      where: { id: completionId },
      data: { status: "APPROVED" },
    });
    await tx.maintenanceRequest.update({
      where: { id: maintenanceRequestId },
      data: { status: "COMPLETED" },
    });

    const invoiceNumber = `INV-${request.id.slice(0, 8).toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const subtotalCents = completion.quote.amountCents;
    const gstCents = completion.quote.gstCents;
    const invoice = await tx.maintenanceInvoice.upsert({
      where: { maintenanceRequestId_quoteId: { maintenanceRequestId, quoteId: completion.quoteId } },
      create: {
        maintenanceRequestId,
        quoteId: completion.quoteId,
        landlordOrganisationId: profile.organisationId!,
        contractorOrganisationId: completion.quote.contractorOrganisationId,
        invoiceNumber: completion.invoiceNumber || invoiceNumber,
        invoiceFileUrl: completion.invoiceFileUrl,
        lineItems: [
          {
            description: request.description,
            amountCents: subtotalCents,
          },
        ],
        subtotalCents,
        gstCents,
        totalCents: subtotalCents + gstCents,
        status: "SUBMITTED",
      },
      update: {
        invoiceNumber: completion.invoiceNumber || invoiceNumber,
        invoiceFileUrl: completion.invoiceFileUrl,
        subtotalCents,
        gstCents,
        totalCents: subtotalCents + gstCents,
        status: "SUBMITTED",
      },
    });

    await tx.notification.create({
      data: {
        organisationId: completion.quote.contractorOrganisationId,
        type: "JOB_COMPLETED",
        title: "Job completed and approved",
        message: "The landlord approved the job completion.",
        link: "/contractor/jobs",
      },
    });

    return invoice;
  });
}

export async function recordMaintenancePayment(
  maintenanceRequestId: string,
  invoiceId: string,
  input: unknown,
) {
  const profile = await profileForOrganisation();
  if (!isLandlordRole(profile.role)) throw new Error("FORBIDDEN");
  const data = invoicePaymentSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const invoice = await tx.maintenanceInvoice.findFirst({
      where: {
        id: invoiceId,
        maintenanceRequestId,
        landlordOrganisationId: profile.organisationId!,
      },
      include: { quote: true },
    });
    if (!invoice) throw new Error("INVOICE_NOT_FOUND");

    const updated = await tx.maintenanceInvoice.update({
      where: { id: invoiceId },
      data: {
        receiptUrl: data.receiptUrl,
        paidAmountCents: data.paidAmountCents,
        paidAt: new Date(),
        status: "PAID",
      },
    });
    await tx.notification.create({
      data: {
        organisationId: invoice.contractorOrganisationId,
        type: "INVOICE_PAID",
        title: "Invoice payment recorded",
        message: `$${(data.paidAmountCents / 100).toFixed(2)} payment was recorded by the landlord.`,
        link: "/contractor/invoices",
      },
    });

    return updated;
  });
}
