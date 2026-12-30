import { z } from "zod";

export const createPropertySchema = z.object({
  name: z.string().trim().min(2).max(100),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200).optional(),
  suburb: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  postcode: z.string().trim().regex(/^\d{4}$/, "Enter a valid 4-digit NZ postcode"),
  propertyType: z.enum(["HOUSE", "APARTMENT", "TOWNHOUSE", "UNIT", "COMMERCIAL", "OTHER"]),
  status: z.enum(["ACTIVE", "UNDER_CONSTRUCTION"]).default("ACTIVE"),
  description: z.string().trim().max(2000).optional(),
  bedrooms: z.coerce.number().int().min(0).max(30),
  bathrooms: z.coerce.number().int().min(0).max(30),
  parkingSpaces: z.coerce.number().int().min(0).max(30),
  features: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  ownerReference: z.string().trim().max(100).optional(),
  photoUrl: z.string().trim().url("Enter a valid image URL").optional().or(z.literal("")),
  weeklyRentCents: z.coerce.number().int().min(0).default(0),
  availableDate: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  units: z.array(z.object({
    name: z.string().trim().min(1).max(100),
    bedrooms: z.coerce.number().int().min(0).max(30).default(0),
    bathrooms: z.coerce.number().int().min(0).max(30).default(0),
    parkingSpaces: z.coerce.number().int().min(0).max(30).default(0),
    weeklyRentCents: z.coerce.number().int().min(0).default(0),
  })).max(100).default([]),
});

export const updatePropertySchema = createPropertySchema.partial();
