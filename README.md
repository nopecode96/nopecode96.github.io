# nopecode96.github.io

Portfolio site of **Novy L (Nope Code)**: fullstack engineer and former head of tech from Bandung, Indonesia, with 20+ years of building software.

- English: https://nopecode96.github.io/
- Bahasa Indonesia: https://nopecode96.github.io/id/

## What's on the site

- Systems in production, each built solo: Locallytrip, SistemForwarding, etalase.online, AsistenCuan and AK-PJUTS, with stack, screenshots and results.
- Career timeline from 2003 to now (Velhive, MyRobin.ID, US DOJ ICITAP, FindTukang, Dokter.ID and earlier).
- How AI is used in production: fallbacks, validated schemas, human hand-off, deterministic money and signatures.
- Stack, FAQ and contact.

## How it's built

A static site with no framework at runtime. Pages are generated from one Python content file and one Jinja2 template, then served by GitHub Pages.

```
_src/content.py      all copy, English and Indonesian side by side, plus project data
_src/page.html.j2    page template
_src/build.py        build script
assets/site.css      styles
assets/app.js        animations and diagrams (uses assets/three.module.min.js)
assets/*.webp        project screenshots
```

`build.py` writes `index.html`, `id/index.html`, `sitemap.xml` and `llms.txt`. The pages also carry schema.org JSON-LD (Person, ProfilePage, project list, FAQ).

## Editing and building

Edit the copy in `_src/content.py`, then rebuild from the repo root:

```bash
pip install jinja2
python3 _src/build.py
```

Commit the generated files together with the source change. To preview locally:

```bash
python3 -m http.server 8000
# open http://localhost:8000/ and http://localhost:8000/id/
```

## Contact

- GitHub: https://github.com/nopecode96
- YouTube: https://www.youtube.com/channel/UCLTIqfXvR_JRcMXz7K6lB8A
- Email: nopecode96@gmail.com
