import { logout } from "@/server/auth/logout";

export async function POST() {
  return logout();
}
