import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/bun";
import {
  upsertDevice,
  insertReading,
  getLatestReadings,
  getLatestReading,
  getAllDevices,
  getLatestAdvice,
} from "./db";
import { analyzeReading } from "./ai";

const app = new Hono();

app.use("*", cors());

// ── POST /api/readings ──────────────────────────────────────────────────────
// Called by the ESP32 every 15 minutes
app.post("/api/readings", async (c) => {
  const body = await c.req.json();

  const {
    device_id,
    device_name = device_id,
    soil_moisture,
    temperature,
    humidity,
    light_lux,
  } = body;

  if (!device_id) return c.json({ error: "device_id required" }, 400);

  upsertDevice(device_id, device_name);
  insertReading({ device_id, soil_moisture, temperature, humidity, light_lux });

  // Run AI analysis async (don't block ESP32 response)
  const reading = getLatestReading(device_id);
  analyzeReading(device_id, device_name, reading).catch(console.error);

  return c.json({ ok: true });
});

// ── GET /api/devices ────────────────────────────────────────────────────────
app.get("/api/devices", (c) => {
  const devices = getAllDevices();
  return c.json(devices);
});

// ── GET /api/devices/:id ────────────────────────────────────────────────────
app.get("/api/devices/:id", (c) => {
  const id = c.req.param("id");
  const latest = getLatestReading(id);
  const history = getLatestReadings(id, 48);
  const advice = getLatestAdvice(id);
  return c.json({ latest, history, advice });
});

// ── GET /api/devices/:id/advice ─────────────────────────────────────────────
app.post("/api/devices/:id/analyze", async (c) => {
  const id = c.req.param("id");
  const devices = getAllDevices() as any[];
  const device = devices.find((d) => d.id === id);
  if (!device) return c.json({ error: "device not found" }, 404);

  const reading = getLatestReading(id);
  if (!reading) return c.json({ error: "no readings yet" }, 404);

  const result = await analyzeReading(id, device.name, reading);
  return c.json(result);
});

// ── Serve static dashboard ──────────────────────────────────────────────────
app.use("/*", serveStatic({ root: "./public" }));

// Fallback to index.html for SPA
app.get("*", (c) => {
  return c.html(Bun.file("./public/index.html").text());
});

const port = parseInt(process.env.PORT || "3000");
console.log(`🌱 GrowOS running on http://localhost:${port}`);

export default { port, fetch: app.fetch };
