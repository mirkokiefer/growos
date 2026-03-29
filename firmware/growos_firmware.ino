#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <DHT.h>
#include <Wire.h>
#include <BH1750.h>
#include <ArduinoJson.h>
#include "config.h"

DHT dht(DHT_PIN, DHT22);
BH1750 lightMeter;

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("🌱 GrowOS Firmware booting...");

  // Init sensors
  dht.begin();
  Wire.begin(BH1750_SDA, BH1750_SCL);
  lightMeter.begin();

  // Connect WiFi
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  SensorReading reading = readSensors();
  printReading(reading);
  postReading(reading);

  Serial.printf("😴 Sleeping %d ms...\n", READ_INTERVAL);
  delay(READ_INTERVAL);
}

struct SensorReading {
  float soilMoisture;   // 0-100%
  float temperature;    // Celsius
  float humidity;       // 0-100%
  float lightLux;       // Lux
  bool  dhtOk;
  bool  lightOk;
};

SensorReading readSensors() {
  SensorReading r;

  // Soil moisture (capacitive, analog)
  int raw = analogRead(SOIL_PIN);
  r.soilMoisture = map(raw, SOIL_DRY_VAL, SOIL_WET_VAL, 0, 100);
  r.soilMoisture = constrain(r.soilMoisture, 0, 100);

  // Temperature & humidity (DHT22)
  r.temperature = dht.readTemperature();
  r.humidity     = dht.readHumidity();
  r.dhtOk        = !isnan(r.temperature) && !isnan(r.humidity);
  if (!r.dhtOk) {
    r.temperature = 0;
    r.humidity    = 0;
    Serial.println("⚠️  DHT22 read failed");
  }

  // Light (BH1750)
  r.lightLux = lightMeter.readLightLevel();
  r.lightOk  = r.lightLux >= 0;
  if (!r.lightOk) {
    r.lightLux = 0;
    Serial.println("⚠️  BH1750 read failed");
  }

  return r;
}

void printReading(SensorReading &r) {
  Serial.println("--- Reading ---");
  Serial.printf("  Soil:  %.1f%%\n", r.soilMoisture);
  Serial.printf("  Temp:  %.1f°C\n", r.temperature);
  Serial.printf("  Hum:   %.1f%%\n", r.humidity);
  Serial.printf("  Light: %.0f lux\n", r.lightLux);
}

void postReading(SensorReading &r) {
  StaticJsonDocument<256> doc;
  doc["device_id"]     = DEVICE_ID;
  doc["device_name"]   = DEVICE_NAME;
  doc["soil_moisture"] = r.soilMoisture;
  doc["temperature"]   = r.temperature;
  doc["humidity"]      = r.humidity;
  doc["light_lux"]     = r.lightLux;
  doc["ts"]            = millis();

  String body;
  serializeJson(doc, body);

  WiFiClientSecure client;
  client.setInsecure(); // For dev; use cert pinning in production

  HTTPClient http;
  String url = String("https://") + API_HOST + API_PATH;
  http.begin(client, url);
  http.addHeader("Content-Type", "application/json");

  int code = http.POST(body);
  if (code > 0) {
    Serial.printf("✅ Posted: HTTP %d\n", code);
  } else {
    Serial.printf("❌ POST failed: %s\n", http.errorToString(code).c_str());
  }
  http.end();
}

void connectWiFi() {
  Serial.printf("📡 Connecting to %s", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n✅ Connected! IP: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\n❌ WiFi failed. Will retry next loop.");
  }
}
