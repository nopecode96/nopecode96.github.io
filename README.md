# nopecode96.github.io

Portfolio of Novy L (Nope Code): fullstack engineer, 20+ years, building with AI.

- English: https://nopecode96.github.io/
- Bahasa Indonesia: https://nopecode96.github.io/id/

## Editing

All copy lives in `_src/content.py` (English and Indonesian side by side). After editing, rebuild:

```bash
pip install jinja2
python3 _src/build.py
```

This regenerates `index.html`, `id/index.html`, `sitemap.xml` and `llms.txt`. Styles are in `assets/site.css`, animations and diagrams in `assets/app.js`.
