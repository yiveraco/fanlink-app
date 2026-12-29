import { forwardToApi } from "@/lib/serverApi";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  return forwardToApi(
    `/fan/public/subscriptions/unsubscribe/${encodeURIComponent(token)}`,
  );
}
