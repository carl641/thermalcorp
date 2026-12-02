#!/usr/bin/env python3
"""Write sitemap.xml (and robots.txt) for every page in the site.

Run from the repository root after changing pages:  python3 tools/build_sitemap.py
lastmod is each page's last commit date, or today for uncommitted changes.
"""
import datetime
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://thermalcorporation.com"

# Pages left out of the sitemap.
EXCLUDE = {
    "microsoft-toolkit-for-windows-10",  # spam post carried over from the WordPress site
    "tools",
}


def lastmod(path):
    rel = str(path.relative_to(ROOT))
    dirty = subprocess.run(["git", "status", "--porcelain", "--", rel], cwd=ROOT,
                           capture_output=True, text=True).stdout.strip()
    if not dirty:
        date = subprocess.run(["git", "log", "-1", "--format=%cs", "--", rel], cwd=ROOT,
                              capture_output=True, text=True).stdout.strip()
        if date:
            return date
    return datetime.date.today().isoformat()


def main():
    pages = []
    for f in sorted(ROOT.glob("**/index.html")):
        rel = f.parent.relative_to(ROOT)
        if rel.parts and (rel.parts[0] in EXCLUDE or rel.parts[0].startswith(".")):
            continue
        url = BASE + "/" + ("" if str(rel) == "." else f"{rel.as_posix()}/")
        pages.append((url, lastmod(f)))
    pages.sort(key=lambda p: (p[0] != BASE + "/", p[0]))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, mod in pages:
        lines.append(f"  <url><loc>{url}</loc><lastmod>{mod}</lastmod></url>")
    lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n", encoding="utf-8")
    print(f"sitemap.xml: {len(pages)} URLs")


if __name__ == "__main__":
    main()
