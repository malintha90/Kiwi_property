export const MAINTENANCE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Roofing",
  "Carpentry",
  "Painting",
  "Heating and cooling",
  "Appliances",
  "Lawn and garden",
  "Pest control",
  "Cleaning",
  "Locks and security",
  "Glazing and windows",
  "Flooring",
  "Structural",
  "Drainage",
  "Gas fitting",
  "Other",
] as const;

export type MaintenanceCategory = (typeof MAINTENANCE_CATEGORIES)[number];
