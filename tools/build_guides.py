#!/usr/bin/env python3
"""Rebuild the two long-form product guides as standalone pages.

The content comes from the blog-post versions of
  /the-complete-guide-to-cartridge-heaters/
  /what-are-mica-band-heaters-a-complete-guide/
(originally from thermalcorporation.com). The script cleans up the WordPress
markup, adds a contents list and a closing CTA, and rewrites index.html in place.
It reads the content from the original commit's copy if the page was already
converted, so it can be re-run safely.

Run from the repository root:  python3 tools/build_guides.py
"""
import html
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_REV = "bd18676"  # last commit with the blog-post versions
FOOTER = (Path(__file__).with_name("footer.html")).read_text().rstrip("\n")

GUIDES = [
    {
        "slug": "the-complete-guide-to-cartridge-heaters",
        "title": "The Complete Guide to Cartridge Heaters",
        "description": "How cartridge heaters are built and how they work, high vs. low watt density, common applications, how to choose one, and installation and maintenance tips.",
        "parent_href": "/cartridge-heaters/",
        "parent_name": "Cartridge Heaters",
        "hero_img": "/images/CH-Image.jpg",
        "hero_alt": "Thermal Corporation cartridge heaters",
        "poster_title": "Send us the hole size. We&rsquo;ll send you the heater.",
        "parent_cta": "View Cartridge Heaters",
    },
    {
        "slug": "what-are-mica-band-heaters-a-complete-guide",
        "title": "What Are Mica Band Heaters? A Complete Guide",
        "description": "What mica band heaters are, their features and benefits, where they are used, how to choose a manufacturer, and installation and maintenance tips.",
        "parent_href": "/mica-band-heaters/",
        "parent_name": "Mica Band Heaters",
        "hero_img": "/images/BH-Image-rotated.jpg",
        "hero_alt": "Thermal Corporation mica band heater",
        "poster_title": "Send us the barrel OD. We&rsquo;ll send you the heater.",
        "parent_cta": "View Mica Band Heaters",
    },
]

# Old live-site links in the content, pointed at their pages here.
LINK_MAP = {
    "https://thermalcorporation.com/mica-band-resources/": "/mica-band-heaters/",
    "https://thermalcorporation.com/band-heater-options/": "/mica-band-heaters/#options",
    "https://maps.app.goo.gl/XGte3v3rieZJHYLW7": "/contact/",
    "https://maps.app.goo.gl/bbcakTNhcCARyP2r8": "/contact/",
}

ARROW = ('<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
         'stroke-width="2.5" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>')


def slugify(text):
    text = html.unescape(re.sub(r"<[^>]+>", "", text)).lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text


def clean(body):
    body = re.sub(r'\s(?:style="font-weight: 400;"|aria-level="1")', "", body)
    body = re.sub(r"<b>(?:<br\s*/?>)+</b>", "", body)
    body = re.sub(r"(?:<br\s*/?>)+\s*</li>", "</li>", body)
    body = re.sub(r"<h4><b>(.*?)</b></h4>", r"<h3>\1</h3>", body)
    body = re.sub(r"<b>(.*?)</b>", r"<strong>\1</strong>", body, flags=re.S)
    body = re.sub(r'\s(?:target="_blank"|rel="noopener")', "", body)
    for old, new in LINK_MAP.items():
        body = body.replace(f'href="{old}"', f'href="{new}"')
    body = body.replace('alt="cartridge heaters" />', 'alt="Cartridge heaters in a range of diameters" loading="lazy">')

    toc = []

    def h1_to_h2(m):
        inner = re.sub(r"<br\s*/?>", " ", m.group(1))
        inner = re.sub(r"\s+", " ", inner).strip()
        hid = slugify(inner)
        toc.append((hid, inner))
        return f'<h2 id="{hid}">{inner}</h2>'

    body = re.sub(r"<h1>(.*?)</h1>", h1_to_h2, body, flags=re.S)
    # One block element per line for readable source.
    body = re.sub(r">\s+<(p|ul|h2|h3|img)\b", r">\n<\1", body)
    return body.strip(), toc


def main():
    for g in GUIDES:
        path = ROOT / g["slug"] / "index.html"
        src = subprocess.run(["git", "show", f"{SOURCE_REV}:{g['slug']}/index.html"],
                             cwd=ROOT, capture_output=True, text=True, check=True).stdout

        # Use the current shared header (from the home page), not the old revision's.
        home = (ROOT / "index.html").read_text()
        header = home[home.index("<!-- ============ HEADER"):home.index("<main id=\"content\">")].rstrip()
        body = src[src.index('<div class="tc-article-body">') + len('<div class="tc-article-body">'):
                   src.index('<nav class="tc-post-nav">')]
        body = body[:body.rindex("</div>")]
        body, toc = clean(body)

        # The first paragraph becomes the hero lede.
        first_p = re.match(r"<p>(.*?)</p>\s*", body, flags=re.S)
        lede = first_p.group(1)
        body = body[first_p.end():]

        toc_items = "\n".join(f'          <li><a href="#{hid}">{text}</a></li>' for hid, text in toc)
        url = f"https://thermalcorporation.com/{g['slug']}/"
        ld = (
            '{"@context":"https://schema.org","@type":"Article",'
            f'"headline":{html.unescape(g["title"])!r},'
            f'"description":{g["description"]!r},'
            f'"image":"https://thermalcorporation.com{g["hero_img"]}",'
            f'"mainEntityOfPage":"{url}",'
            '"publisher":{"@type":"Organization","name":"Thermal Corporation",'
            '"logo":{"@type":"ImageObject","url":"https://thermalcorporation.com/images/2026-Thermal-Corporation-Logo-2-1.png"}}}'
        ).replace("'", '"')

        page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{g['title']} – Thermal Corporation</title>
  <meta name="description" content="{g['description']}">
  <link rel="canonical" href="{url}">
  <link rel="icon" href="/images/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/header.css?v=4">
  <link rel="stylesheet" href="/assets/css/footer.css">
  <link rel="stylesheet" href="/assets/css/guide.css">
  <script type="application/ld+json">{ld}</script>
</head>
<body>
  <a class="skip-link screen-reader-text" href="#content">Skip to content</a>

{header}

  <main id="content" class="tc-guide">

    <!-- BREADCRUMB -->
    <nav class="tc-crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span>/</span><a href="/products/">Products</a><span>/</span><a href="{g['parent_href']}">{g['parent_name']}</a><span>/</span><strong>Complete Guide</strong>
    </nav>

    <!-- HERO -->
    <section class="tc-guide-hero">
      <div class="tc-guide-hero-copy">
        <div class="tc-flame"></div>
        <div class="tc-kicker">Complete guide</div>
        <h1>{g['title']}</h1>
        <p>{lede}</p>
        <div class="tc-guide-actions">
          <a class="tc-btn" href="/quote-request/">Request a Quote {ARROW}</a>
          <a class="tc-btn-plain" href="{g['parent_href']}">{g['parent_cta']}</a>
        </div>
      </div>
      <div class="tc-guide-hero-media"><img src="{g['hero_img']}" alt="{g['hero_alt']}" width="600" height="600" decoding="async"></div>
    </section>

    <!-- CONTENTS + ARTICLE -->
    <div class="tc-guide-layout">
      <nav class="tc-guide-toc" aria-label="In this guide">
        <div class="tc-guide-toc-inner">
          <div class="tc-guide-toc-title">In this guide</div>
          <ol>
{toc_items}
          </ol>
        </div>
      </nav>
      <article class="tc-guide-body">
{body}
      </article>
    </div>

    <!-- POSTER CTA -->
    <section class="tc-guide-poster">
      <div style="display:flex; flex-direction:column; gap:20px">
        <div class="tc-flame"></div>
        <div class="tc-guide-poster-kicker">Request a quote</div>
        <h2 class="tc-guide-poster-title">{g['poster_title']}</h2>
      </div>
      <div class="tc-guide-poster-actions">
        <a class="tc-btn tc-btn--inverse" href="/quote-request/">Request a Quote {ARROW}</a>
        <a class="tc-btn-plain tc-btn-plain--inverse" href="{g['parent_href']}">{g['parent_cta']}</a>
        <a class="tc-btn-plain tc-btn-plain--inverse" href="tel:+18006332962">Call (800) 633-2962</a>
      </div>
    </section>

  </main>

{FOOTER}

  <script src="/assets/js/header.js"></script>
  <script src="/assets/js/guide.js"></script>
</body>
</html>
"""
        path.write_text(page, encoding="utf-8")
        print(f"wrote {path.relative_to(ROOT)} ({len(toc)} sections)")


if __name__ == "__main__":
    main()
