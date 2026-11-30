# Hanukkah 2026

Static event website in EN / RU / HE, English by default. Python 3.9+ builds the HTML; the website itself runs in the browser. No application server or `.env` file is required.

## Environments

| Environment | URL | Hosting |
| --- | --- | --- |
| Local | http://hanukkahhilton2026.local/ | Docker nginx on this Mac, serving `dist/` |
| Staging | https://staging.hanukkahhilton2026.ru/ | REG.RU, `31.31.197.39`, Let's Encrypt HTTPS |
| Production | https://hanukkahhilton2026.ru/ | REG.RU, `31.31.197.39`, Let's Encrypt HTTPS |
| OpenAI | https://hanukkah-hilton-2026-evening.jurenites.chatgpt.site/ | Separately published copy |

Local edits do not automatically update staging, production, or OpenAI.

## Run locally

Run commands from this project folder. Start Docker Desktop, then:

```sh
python3 generate.py
docker compose up -d
```

Open http://hanukkahhilton2026.local/. nginx serves `dist/` on port 80. Rebuild after edits, then refresh. Stop with `docker compose down`.

The local domain requires this entry in `/etc/hosts` (already configured on this Mac):

```text
127.0.0.1 hanukkahhilton2026.local
```

If the domain fails, try http://127.0.0.1/ and check `docker compose ps`. The hosts entry replaces reliance on Bonjour.

### Without Docker

```sh
python3 generate.py
python3 -m http.server 8180 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8180/. Python's built-in server only serves files; it does not rebuild them. Keep the terminal open; stop with Ctrl+C. This option uses port 8180, not the local domain's default port 80.

## Edit

`content.json`: translations. `event.json`: event details and canonical origin.
`templates/`: HTML. `src/styles/`: CSS. `src/scripts/`: JavaScript.
Rebuild with `python3 generate.py`. Do not hand-edit generated files; preserve `dist/assets/`.

## Deploy

REG.RU server: `server292.hosting.reg.ru`, account `u3590863`. Paths below are relative to the account home.

| Target | Source Git checkout | Public folder |
| --- | --- | --- |
| Staging | `~/projects/hanukkah-hilton-staging` (branch `staging`) | `~/www/staging.hanukkahhilton2026.ru/` |
| Production | `~/projects/hanukkah-hilton` (branch `main`) | `~/www/hanukkahhilton2026.ru/` |

Build, then copy only the contents of `dist/` into the target public folder. Never upload `.git`, source files, or `legacy/`. No Git remote or automatic deployment is configured.

Production DNS (`@` and `www`) points to `31.31.197.39`. The canonical origin in `event.json` is `https://hanukkahhilton2026.ru`. Promote only the tested `dist/` build, never the whole staging public folder. Back up production before replacing files.

TLS: `hanukkahhilton2026.ru_le1` in ISPmanager covers the root domain and `www`, valid until 2027-02-28. Issued using DNS validation; renewal may require fresh `_acme-challenge` TXT records in REG.RU. Check renewal before expiry.

## Archive

Original website and media: [legacy/](legacy/README.md). Available on staging at `/legacy/hanukkah-2026/`, excluded from production.
