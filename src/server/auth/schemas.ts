import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const registerSchema = loginSchema.extend({
  organisationName: z.string().trim().min(2, "Organisation name is required").max(100),
  displayName: z.string().trim().min(2, "Your name is required").max(100),
  accountType: z.enum(["LANDLORD", "PROPERTY_MANAGER", "TENANT", "CONTRACTOR"]),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});
