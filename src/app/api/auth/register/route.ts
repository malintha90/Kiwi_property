import type { NextRequest } from "next/server";
import { register } from "@/server/auth/register";

export async function POST(request: NextRequest) {
  return register(request);
}
