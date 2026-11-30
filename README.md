# Hanukkah 2026

Static event website, RU / EN / HE. Requires Python 3.9+.

## Run locally

From this project folder:

```sh
python3 generate.py
python3 -m http.server 8180 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8180/ (English by default). Stop with Ctrl+C.

Local domain on the configured Mac: `docker compose up -d`, then open http://hanukkahhilton2026.local. Docker Desktop must be running. Bonjour registration is managed by `local.hanukkah-hilton` in LaunchAgents.

## Edit

`content.json`: text and translations. `event.json`: event details and domain.
`templates/`: HTML. `src/styles/`: CSS. `src/scripts/`: JavaScript.
Rebuild after editing. Do not edit generated files; keep `dist/assets/`.

## Deploy

Set `origin` in `event.json` to `https://hanukkahhilton2026.ru`, rebuild, then upload the contents of `dist/` to `www/hanukkahhilton2026.ru/`.
Enable Let's Encrypt with automatic renewal and HTTPS redirect in the hosting panel.

## Archive

Original website and media: [legacy/](legacy/README.md). Not part of the production build.

Server source repository: `~/projects/hanukkah-hilton`. Public files: `~/www/hanukkahhilton2026.ru`, copied from `dist/`. No Git remote configured.
