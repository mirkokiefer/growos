#pragma once

// WiFi credentials
#define WIFI_SSID     "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// GrowOS API endpoint
#define API_HOST      "growos.vercel.app"  // or your local IP e.g. "192.168.1.100"
#define API_PORT      443
#define API_PATH      "/api/readings"
#define API_USE_HTTPS true

// Device identity
#define DEVICE_ID     "plant-01"
#define DEVICE_NAME   "Basil Pot"

// Sensor pins
#define SOIL_PIN      34   // Analog pin for capacitive soil moisture sensor
#define DHT_PIN       4    // Digital pin for DHT22
#define BH1750_SDA    21   // I2C SDA for BH1750 light sensor
#define BH1750_SCL    22   // I2C SCL for BH1750 light sensor

// Soil sensor calibration (adjust for your sensor)
// Read in air (dry) and submerged in water (wet)
#define SOIL_DRY_VAL  3200
#define SOIL_WET_VAL  1400

// Reading interval (milliseconds)
#define READ_INTERVAL 900000  // 15 minutes
