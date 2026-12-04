"""Build index.html (English) and id/index.html (Indonesian), sitemap.xml and llms.txt.

Run from the repo root:  python3 _src/build.py
"""
import json
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from markupsafe import Markup

import content as C

ROOT = Path(__file__).resolve().parent.parent
env = Environment(loader=FileSystemLoader(Path(__file__).parent), autoescape=select_autoescape(["html", "j2"]),
                  trim_blocks=False, lstrip_blocks=False)
tpl = env.get_template("page.html.j2")


def jsonld(c):
    url = C.SITE + c["path"]
    person_id = C.SITE + "/#person"
    knows = sorted({t for group in C.STACK.values() for t in group})
    graph = [
        {"@type": "WebSite", "@id": C.SITE + "/#website", "url": C.SITE + "/", "name": "Nope Code",
         "inLanguage": ["en", "id"], "publisher": {"@id": person_id}},
        {"@type": "ProfilePage", "@id": url + "#profile", "url": url, "name": c["title"], "description": c["desc"],
         "inLanguage": c["lang"], "isPartOf": {"@id": C.SITE + "/#website"}, "mainEntity": {"@id": person_id},
         "dateModified": C.UPDATED},
        {"@type": "Person", "@id": person_id, "name": "Novy L", "alternateName": "Nope Code",
         "jobTitle": "Fullstack Engineer", "homeLocation": {"@type": "Place", "name": "Bandung, Indonesia"}, "description": c["desc"], "url": C.SITE + "/",
         "image": C.SITE + "/assets/og.png",
         "address": {"@type": "PostalAddress", "addressCountry": "ID"},
         "knowsLanguage": ["en", "id"], "knowsAbout": knows + ["Fullstack development", "AI engineering", "Multi-tenant SaaS"],
         "sameAs": [C.GITHUB, C.YOUTUBE]},
        {"@type": "ItemList", "@id": url + "#systems", "name": c["work_h"], "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "item": {
                "@type": "SoftwareApplication", "name": p["name"], "url": p["url"],
                "applicationCategory": "BusinessApplication", "operatingSystem": "Web",
                "description": c["cases"][p["id"]]["lead"], "creator": {"@id": person_id}}}
            for i, p in enumerate(C.PROJECTS)]},
        {"@type": "FAQPage", "@id": url + "#faq", "inLanguage": c["lang"], "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in c["faq"]]},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1).replace("</", "<\\/")


def render(c, other):
    html = tpl.render(c=c, other=other, site=C.SITE, email=C.EMAIL, github=C.GITHUB, youtube=C.YOUTUBE,
                      projects=C.PROJECTS, projects_by_id={p["id"]: p for p in C.PROJECTS},
                      stack=C.STACK, updated=C.UPDATED, jsonld=Markup(jsonld(c)))
    out = ROOT / c["path"].strip("/") / "index.html" if c["path"] != "/" else ROOT / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT))


render(C.EN, C.ID)
render(C.ID, C.EN)

(ROOT / "sitemap.xml").write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
""" + "".join(f"""  <url>
    <loc>{C.SITE}{path}</loc>
    <lastmod>{C.UPDATED}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="{C.SITE}/"/>
    <xhtml:link rel="alternate" hreflang="id" href="{C.SITE}/id/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{C.SITE}/"/>
  </url>
""" for path in ("/", "/id/")) + "</urlset>\n", encoding="utf-8")

e = C.EN
lines = [
    "# Novy L (Nope Code)", "",
    "> " + e["desc"], "",
    "Fullstack engineer based in Indonesia, 20+ years building software. Works in English and Bahasa Indonesia.",
    f"Contact: use the contact button at {C.SITE}/#contact. Open to fully remote roles (worldwide or APAC) and relocation to Australia, the US or Europe.", "",
    "## Pages", f"- [Portfolio (English)]({C.SITE}/)", f"- [Portfolio (Bahasa Indonesia)]({C.SITE}/id/)", "",
    "## Systems in production (each built solo)",
]
for p in C.PROJECTS:
    lines.append(f"- [{p['name']}]({p['url']}): {e['cases'][p['id']]['lead']} Stack: {p['stack']}. "
                 + ("Uses AI in production." if p["ai"] else "No AI by design."))
lines += ["", "## Experience"] + [f"- {y}: {r}, {o}. {n}." for y, r, o, n in e["timeline"]]
lines += ["", "## How Novy uses AI"] + [f"- {h}: {t}" for h, t, _ in e["principles"]]
lines += ["", "## Stack"] + [f"- {e['stack_groups'][k]}: {', '.join(v)}" for k, v in C.STACK.items()]
lines += ["", "## FAQ"] + [f"- Q: {q}\n  A: {a}" for q, a in e["faq"]]
lines += ["", f"## Links", f"- GitHub: {C.GITHUB}", f"- YouTube: {C.YOUTUBE}", "", f"Last updated: {C.UPDATED}"]
(ROOT / "llms.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("wrote sitemap.xml, llms.txt")
