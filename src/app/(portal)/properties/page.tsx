import { redirect } from "next/navigation";

export const instant = false;

export default function PropertiesRedirect() {
  redirect("/landlord/properties");
}
