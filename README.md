# Hanukkah 2026

Static event website in EN / RU / HE, English by default. Python 3.9+ builds the HTML; the website itself runs in the browser. No application server or `.env` file is required.

## Environments

| Environment | URL | Hosting |
| --- | --- | --- |
| Local | http://hanukkahhilton2026.local/ | Docker nginx on this Mac, serving `dist/` |
| Staging | https://staging.hanukkahhilton2026.ru/ | REG.RU, `31.31.197.39`, Let's Encrypt HTTPS |
| Production | https://hanukkahhilton2026.ru/ | Existing live site, `151.248.117.131`; migration to REG.RU is pending |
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
| Prepared production | `~/projects/hanukkah-hilton` (branch `main`) | `~/www/hanukkahhilton2026.ru/` |

Build, then copy only the contents of `dist/` into the target public folder. Never upload `.git`, source files, or `legacy/`. No Git remote or automatic deployment is configured.

Production cutover is a separate step: set `event.json` origin to `https://hanukkahhilton2026.ru`, rebuild, configure the production site and trusted HTTPS in ISPmanager, then change production DNS. Keep production unchanged until cutover is approved.

## Archive

Original website and media: [legacy/](legacy/README.md). Excluded from deployment.
