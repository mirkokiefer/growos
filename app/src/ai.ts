import Anthropic from "@anthropic-ai/sdk";
import { insertAdvice } from "./db";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export type Reading = {
  soil_moisture: number;
  temperature: number;
  humidity: number;
  light_lux: number;
  created_at: string;
};

export async function analyzeReading(device_id: string, device_name: string, reading: Reading): Promise<{ advice: string; status: string }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { advice: "Set ANTHROPIC_API_KEY to enable AI advice.", status: "ok" };
  }

  const prompt = `You are GrowOS, an AI plant care advisor. A sensor just reported the following reading for "${device_name}":

- Soil moisture: ${reading.soil_moisture.toFixed(1)}%
- Temperature: ${reading.temperature.toFixed(1)}°C
- Humidity: ${reading.humidity.toFixed(1)}%
- Light: ${reading.light_lux.toFixed(0)} lux
- Time: ${reading.created_at}

Give a short, practical care instruction in 1-2 sentences. Be specific and actionable.
Also output a status: "ok", "warning", or "critical".

Respond in JSON: { "advice": "...", "status": "ok|warning|critical" }`;

  const msg = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 200,
    messages: [{ role: "user", content: prompt }],
  });

  const text = (msg.content[0] as any).text.trim();
  
  try {
    // Extract JSON from response
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON found");
    const result = JSON.parse(match[0]);
    const advice = result.advice || text;
    const status = ["ok", "warning", "critical"].includes(result.status) ? result.status : "ok";
    
    insertAdvice(device_id, advice, status);
    return { advice, status };
  } catch {
    insertAdvice(device_id, text, "ok");
    return { advice: text, status: "ok" };
  }
}
