# Legacy files

`hanukkah-2026/` contains the original saved website and supplied media. Kept for reference; not included in the current `dist/` build.

To preview, run from the project root:

```sh
python3 -m http.server 8182 --bind 127.0.0.1 --directory legacy/hanukkah-2026
```

Open http://127.0.0.1:8182/ and select the HTML file.

Staging preview: https://staging.hanukkahhilton2026.ru/legacy/hanukkah-2026/

The staging web folder contains a separate archive copy with an `index.html` entry point and `fonts.css` for the saved font stylesheet. It is excluded from search indexing. Production deployments must copy only `dist/`, never the entire staging web folder.
