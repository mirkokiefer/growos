# 🌱 GrowOS

**Open-source AI plant care for food sovereignty.**

GrowOS connects cheap ESP32 sensors to an edge AI agent that monitors your plants, gives care instructions, and alerts you when action is needed. No cloud lock-in. No subscription. Just grow food.

## Why

800M+ people face food insecurity. Most precision agriculture solutions are industrial-scale or expensive. GrowOS makes it accessible with <$20 hardware and open-source software.

## Architecture

```
[ESP32 + sensors] → HTTP POST → [GrowOS API] → [AI Agent] → [Dashboard + Alerts]
                                      ↓
                               [SQLite / Postgres]
```

## Hardware (< $20 total)

| Part | Cost |
|------|------|
| ESP32 dev board | ~$4 |
| Capacitive soil moisture sensor | ~$2 |
| DHT22 temp/humidity sensor | ~$2 |
| Light sensor (BH1750) | ~$2 |
| Jumper wires + breadboard | ~$5 |

## Quick Start

### 1. Flash the ESP32

```bash
cd firmware
# Edit config.h with your WiFi + API endpoint
# Flash with Arduino IDE or PlatformIO
```

### 2. Run the API + Dashboard

```bash
cd app
bun install
bun run dev
```

Open http://localhost:3000

### 3. Configure AI alerts

Set your Anthropic API key in `.env`:
```
ANTHROPIC_API_KEY=your_key_here
```

The AI agent checks readings every 15 minutes and surfaces actionable care instructions.

## Roadmap

- [x] ESP32 firmware (soil, temp, humidity, light)
- [x] REST API (ingest + query sensor data)
- [x] Live dashboard
- [x] AI care recommendations
- [ ] Multi-plant / multi-device support
- [ ] MQTT support
- [ ] Mobile push notifications
- [ ] Robotic watering arm integration (lerobot so-101)

## Philosophy

- **Open first** — MIT licensed, forever
- **Cheap hardware** — if a farmer in Thailand can't afford it, we redesign
- **Works offline** — local-first, cloud optional
- **AI as advisor, not gatekeeper** — you own your data and decisions

## Contributing

PRs welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT © Mirko Kiefer / Blackbelt Labs
