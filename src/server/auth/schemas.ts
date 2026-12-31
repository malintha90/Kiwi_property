import { z } from "zod";
import { MAINTENANCE_CATEGORIES } from "@/constants/maintenance-categories";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const registerSchema = loginSchema.extend({
  organisationName: z.string().trim().min(2, "Organisation name is required").max(100),
  displayName: z.string().trim().min(2, "Your name is required").max(100),
  accountType: z.enum(["LANDLORD", "PROPERTY_MANAGER", "TENANT", "CONTRACTOR"]),
  categories: z.array(z.enum(MAINTENANCE_CATEGORIES)).max(MAINTENANCE_CATEGORIES.length).optional().default([]),
}).superRefine((value, ctx) => {
  if (value.accountType === "CONTRACTOR" && value.categories.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["categories"],
      message: "Select at least one maintenance category",
    });
  }
});

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});
