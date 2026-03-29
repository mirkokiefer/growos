import { Database } from "bun:sqlite";
import path from "path";
import { mkdirSync } from "fs";

const DB_PATH = process.env.DB_PATH || path.join(import.meta.dir, "../data/growos.db");
mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH, { create: true });

db.exec(`
  CREATE TABLE IF NOT EXISTS devices (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS readings (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id     TEXT NOT NULL,
    soil_moisture REAL,
    temperature   REAL,
    humidity      REAL,
    light_lux     REAL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (device_id) REFERENCES devices(id)
  );

  CREATE TABLE IF NOT EXISTS ai_advice (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id   TEXT NOT NULL,
    advice      TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'ok',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_readings_device ON readings(device_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_advice_device   ON ai_advice(device_id, created_at DESC);
`);

const stmtUpsertDevice = db.prepare(`
  INSERT INTO devices (id, name) VALUES (?, ?)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name
`);

const stmtInsertReading = db.prepare(`
  INSERT INTO readings (device_id, soil_moisture, temperature, humidity, light_lux)
  VALUES ($device_id, $soil_moisture, $temperature, $humidity, $light_lux)
`);

const stmtLatestReadings = db.prepare(`
  SELECT * FROM readings WHERE device_id = ? ORDER BY created_at DESC LIMIT ?
`);

const stmtLatestReading = db.prepare(`
  SELECT * FROM readings WHERE device_id = ? ORDER BY created_at DESC LIMIT 1
`);

const stmtAllDevices = db.prepare(`SELECT * FROM devices ORDER BY created_at DESC`);

const stmtInsertAdvice = db.prepare(`
  INSERT INTO ai_advice (device_id, advice, status) VALUES (?, ?, ?)
`);

const stmtLatestAdvice = db.prepare(`
  SELECT * FROM ai_advice WHERE device_id = ? ORDER BY created_at DESC LIMIT 1
`);

export function upsertDevice(id: string, name: string) {
  stmtUpsertDevice.run(id, name);
}

export function insertReading(r: {
  device_id: string;
  soil_moisture: number;
  temperature: number;
  humidity: number;
  light_lux: number;
}) {
  stmtInsertReading.run({
    $device_id: r.device_id,
    $soil_moisture: r.soil_moisture,
    $temperature: r.temperature,
    $humidity: r.humidity,
    $light_lux: r.light_lux,
  });
}

export function getLatestReadings(device_id: string, limit = 48) {
  return stmtLatestReadings.all(device_id, limit);
}

export function getLatestReading(device_id: string) {
  return stmtLatestReading.get(device_id) as any;
}

export function getAllDevices() {
  return stmtAllDevices.all();
}

export function insertAdvice(device_id: string, advice: string, status: string) {
  stmtInsertAdvice.run(device_id, advice, status);
}

export function getLatestAdvice(device_id: string) {
  return stmtLatestAdvice.get(device_id) as any;
}
