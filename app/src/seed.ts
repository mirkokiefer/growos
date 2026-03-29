// Seed demo data for development
import { upsertDevice, insertReading } from "./db";

const DEVICE_ID = "plant-01";
const DEVICE_NAME = "Basil Pot";

upsertDevice(DEVICE_ID, DEVICE_NAME);

const now = Date.now();
const INTERVAL = 15 * 60 * 1000; // 15 min

// Generate 48 readings (12 hours of history)
for (let i = 47; i >= 0; i--) {
  const t = now - i * INTERVAL;
  const hour = new Date(t).getHours();

  // Simulate realistic patterns
  const soilBase = 45 - i * 0.3; // gradually drying out
  const soil = Math.max(10, soilBase + (Math.random() - 0.5) * 3);
  const temp = 26 + Math.sin((hour / 24) * Math.PI * 2) * 4 + (Math.random() - 0.5);
  const hum = 65 + Math.sin((hour / 24) * Math.PI * 2) * 10 + (Math.random() - 0.5) * 5;
  const light = hour >= 6 && hour <= 18
    ? 800 * Math.sin(((hour - 6) / 12) * Math.PI) + Math.random() * 100
    : Math.random() * 20;

  insertReading({
    device_id: DEVICE_ID,
    soil_moisture: parseFloat(soil.toFixed(1)),
    temperature: parseFloat(temp.toFixed(1)),
    humidity: parseFloat(hum.toFixed(1)),
    light_lux: parseFloat(light.toFixed(0)),
  });
}

console.log(`✅ Seeded 48 readings for "${DEVICE_NAME}"`);
process.exit(0);
