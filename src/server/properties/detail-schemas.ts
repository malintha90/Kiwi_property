import { z } from "zod";
import { MAINTENANCE_CATEGORIES } from "@/constants/maintenance-categories";

export const tenantSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  phone: z.string().trim().max(30).optional(),
});

export const tenancySchema = z.object({
  tenantIds: z.preprocess(
    (value) => typeof value === "string" ? value.split(",").filter(Boolean) : value,
    z.array(z.uuid()).min(1, "Select at least one tenant").max(20),
  ),
  unitId: z.string().uuid().optional().or(z.literal("")),
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().optional().or(z.literal("")),
  rentCents: z.coerce.number().int().min(0),
  frequency: z.enum(["WEEKLY", "FORTNIGHTLY", "MONTHLY"]),
  bondCents: z.coerce.number().int().min(0).default(0),
  agreementUrl: z.string().url().optional().or(z.literal("")),
  agreementName: z.string().trim().max(200).optional(),
});

export const rentChargeSchema = z.object({
  tenancyId: z.uuid(),
  dueDate: z.string().trim().min(1),
  amountCents: z.coerce.number().int().min(1),
  description: z.string().trim().max(500).optional(),
});

export const maintenanceSchema = z.object({
  category: z.enum(MAINTENANCE_CATEGORIES),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH", "EMERGENCY"]),
  description: z.string().trim().min(5).max(3000),
  accessNotes: z.string().trim().max(1000).optional(),
  unitId: z.string().uuid().optional().or(z.literal("")),
  imageUrls: z.array(z.string().trim().min(1).max(500)).max(10).optional().default([]),
});

export const contractorSchema = z.object({
  businessName: z.string().trim().min(2).max(150),
  categories: z.array(z.enum(MAINTENANCE_CATEGORIES)).min(1, "Select at least one category").max(MAINTENANCE_CATEGORIES.length),
  contactName: z.string().trim().max(100).optional(),
  email: z.email().trim().toLowerCase().optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  nzbn: z.string().trim().max(30).optional(),
  gstRegistered: z.union([z.boolean(), z.enum(["true", "false"])]).transform((value) => value === true || value === "true").default(false),
});

export const documentSchema = z.object({
  name: z.string().trim().min(2).max(200),
  category: z.enum(["Agreement", "Invoice", "Photo", "Report", "Other"]),
  fileUrl: z.string().url(),
  fileType: z.string().trim().min(1).max(100),
  fileSize: z.coerce.number().int().min(1).max(100_000_000),
});

export const quoteSchema = z.object({
  amountCents: z.coerce.number().int().positive(),
  gstCents: z.coerce.number().int().min(0).default(0),
  description: z.string().trim().min(10).max(3000),
  estimatedStartAt: z.string().datetime().optional().or(z.literal("")),
  estimatedDuration: z.string().trim().max(100).optional(),
  quoteFileStoragePath: z.string().trim().min(1).max(500).optional(),
  quoteFileUrl: z.string().url().optional().or(z.literal("")),
  quoteFileName: z.string().trim().max(200).optional(),
});

export const completionSchema = z.object({
  quoteId: z.uuid(),
  description: z.string().trim().min(10).max(3000),
  completedAt: z.string().datetime(),
  imageUrls: z.array(z.string().trim().min(1).max(500)).max(10).default([]),
  invoiceFileUrl: z.string().url().optional().or(z.literal("")),
  invoiceNumber: z.string().trim().max(100).optional(),
});

export const invoicePaymentSchema = z.object({
  receiptUrl: z.string().url(),
  paidAmountCents: z.coerce.number().int().positive(),
});
