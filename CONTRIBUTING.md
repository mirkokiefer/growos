# Contributing to GrowOS

GrowOS is open-source and welcomes contributions of all kinds.

## Ways to contribute

- 🐛 **Bug reports** — open an issue
- 💡 **Feature ideas** — open a discussion
- 🔧 **Hardware support** — new sensor drivers, board variants
- 🌍 **Translations** — dashboard in more languages
- 📖 **Docs** — better setup guides, wiring diagrams

## Development setup

```bash
# Clone
git clone https://github.com/mirkokiefer/growos
cd growos/app

# Install
bun install

# Seed demo data
bun run seed

# Run dev server
bun run dev
```

## Firmware

Use PlatformIO (recommended) or Arduino IDE.

1. Open `firmware/` in PlatformIO
2. Edit `config.h` with your credentials
3. Flash to any ESP32 dev board

## Code style

- TypeScript for the app
- Arduino C++ for firmware
- Keep it simple — this runs on $4 hardware

## License

By contributing, you agree your code will be released under the MIT license.
