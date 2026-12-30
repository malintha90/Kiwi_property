import { z } from "zod";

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
  category: z.string().trim().min(2).max(100),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH", "EMERGENCY"]),
  description: z.string().trim().min(5).max(3000),
  accessNotes: z.string().trim().max(1000).optional(),
  unitId: z.string().uuid().optional().or(z.literal("")),
});

export const contractorSchema = z.object({
  businessName: z.string().trim().min(2).max(150),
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
