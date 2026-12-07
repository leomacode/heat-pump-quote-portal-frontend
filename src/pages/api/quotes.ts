import type { NextApiRequest, NextApiResponse } from "next";

// Forwards the advice form to Django. Django validates and prices the quote.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { houseType, floorArea, gasUsage } = req.body ?? {};
  try {
    const upstream = await fetch(`${process.env.BACKEND_URL}/api/quotes/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Django rate-limits per visitor IP (NUM_PROXIES=1 takes the last entry).
        // The socket address can't be spoofed by the client.
        // ponytail: if Next ever sits behind a reverse proxy, use that proxy's client-IP header here.
        "X-Forwarded-For": req.socket.remoteAddress ?? "",
      },
      // Don't let a hanging Django keep the visitor on "Bezig…" forever: abort → 502 below.
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        house_type: houseType,
        floor_area: floorArea,
        annual_gas_usage: gasUsage,
      }),
    });
    return res.status(upstream.status).json(await upstream.json());
  } catch {
    return res.status(502).json({ error: "Backend unavailable" });
  }
}
