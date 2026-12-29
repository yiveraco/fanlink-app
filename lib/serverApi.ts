// Server-side helper: forwards a request to the Yivera API using the runtime env.
// Browser code cannot rely on NEXT_PUBLIC_* being inlined at build time on every host.
const SITE_URL = "https://play.yivera.com";

export async function forwardToApi(path: string, body?: unknown) {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) {
    return Response.json(
      { status: "error", message: "Service is not configured" },
      { status: 503 },
    );
  }
  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: SITE_URL,
        Referer: `${SITE_URL}/`,
        "User-Agent": "Mozilla/5.0 (compatible; Yivera/1.0)",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return Response.json(
      { status: "error", message: "Could not reach the service" },
      { status: 502 },
    );
  }
}
