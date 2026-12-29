import type { NextRequest } from "next/server";
import { login } from "@/server/auth/login";

export async function POST(request: NextRequest) {
  return login(request);
}
