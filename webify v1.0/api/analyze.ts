import type { VercelRequest, VercelResponse } from "@vercel/node";
import { analyzeWebsite } from "./_lib/analyzeWebsite.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { url } = req.body || {};
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "A valid URL is required" });
  }

  try {
    const result = await analyzeWebsite(url);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || String(err) });
  }
}
