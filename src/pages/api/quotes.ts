import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { houseType, floorArea } = req.body ?? {};
  if (
    typeof houseType !== "string" ||
    typeof floorArea !== "number" ||
    floorArea <= 0
  ) {
    return res.status(400).json({ error: "Invalid input" });
  }
  console.log("Secret on server:", process.env.API_SECRET); // terminal only
  const quote = {
    id: crypto.randomUUID(),
    houseType,
    floorArea,
    priceEur: 3000 + floorArea * 15,
  };
  return res.status(201).json(quote);
}
