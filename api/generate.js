import OpenAI from "openai";
import { toFile } from "openai/uploads";

// Vercel serverless function (Node runtime). Holds the OpenAI API key
// server-side via the OPENAI_API_KEY environment variable — it must never
// be embedded in the client-side HTML/JS.

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // guard against oversized payloads

function buildPrompt({ baseColor, veinColor, scale, lineAmount }) {
  const veinDensity =
    lineAmount > 65 ? "dense, richly veined" : lineAmount > 35 ? "moderately veined" : "sparse, delicately veined";
  const grain = scale > 2.2 ? "large, bold marbling" : scale > 1.3 ? "medium-scale marbling" : "fine, tight marbling";

  return (
    "Transform this flat vector illustration into a photorealistic professional product photograph " +
    "of a hand-thrown glazed ceramic vase. Preserve the exact silhouette and proportions shown in the " +
    "reference image precisely — do not change its outline or shape. Preserve the exact marble glaze " +
    `pattern and colors shown (base tone ${baseColor}, vein tone ${veinColor}), rendered as ${grain}, ` +
    `${veinDensity}, with a glossy ceramic glaze finish and realistic specular highlights. ` +
    "Photograph it sitting on a rustic wooden pottery-studio table, soft directional window light " +
    "casting diagonal shadows across an olive plaster wall in the background, shallow depth of field, " +
    "shot on a full-frame camera with an 85mm lens, editorial ceramics photography style."
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    res.status(500).json({ error: "Server is missing OPENAI_API_KEY" });
    return;
  }

  try {
    const { image, baseColor, veinColor, scale, lineAmount } = req.body || {};

    if (!image || typeof image !== "string" || !image.startsWith("data:image/")) {
      res.status(400).json({ error: "Missing or invalid reference image" });
      return;
    }

    const base64 = image.slice(image.indexOf(",") + 1);
    const buffer = Buffer.from(base64, "base64");

    if (buffer.byteLength > MAX_IMAGE_BYTES) {
      res.status(413).json({ error: "Reference image too large" });
      return;
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const referenceFile = await toFile(buffer, "vessel.png", { type: "image/png" });

    const prompt = buildPrompt({
      baseColor: baseColor || "#f2ede0",
      veinColor: veinColor || "#3b4a8f",
      scale: Number(scale) || 1.8,
      lineAmount: Number(lineAmount) || 42,
    });

    const result = await client.images.edit({
      image: referenceFile,
      prompt,
      model: "gpt-image-1",
      size: "1024x1536",
      quality: "high",
      input_fidelity: "high",
      n: 1,
    });

    const rendered = result.data && result.data[0] && result.data[0].b64_json;
    if (!rendered) {
      res.status(502).json({ error: "No image returned from the model" });
      return;
    }

    res.status(200).json({ image: `data:image/png;base64,${rendered}` });
  } catch (err) {
    console.error("generate error:", err);
    const message = err && err.message ? err.message : "Generation failed";
    res.status(500).json({ error: message });
  }
}
