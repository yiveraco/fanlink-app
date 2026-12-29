import { forwardToApi } from "@/lib/serverApi";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return forwardToApi("/fan/public/subscriptions", body);
}
