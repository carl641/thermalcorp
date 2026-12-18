"""Rebuild carlh266.sg-host.com as a static site.

usage: python3 -I build.py <src_dir> <out_dir>
"""
import html as htmlmod, json, os, pathlib, re, sys, urllib.parse, subprocess, time
from email.utils import format_datetime
from datetime import datetime

SRC, OUT = sys.argv[1], sys.argv[2]
STAGE = 'https://carlh266.sg-host.com'
PROD = 'https://thermalcorporation.com'

PAGES = ['home', 'products', 'mica-band-heaters', 'ceramic-band-heaters', 'rectangular-band-heaters',
         'strip-heaters', 'cartridge-heaters', 'thermocouples-rtds', 'accessories', 'resources',
         'how-to-order', 'faq', 'order-form', 'sizing-watt-density', 'termination-lead-options',
         'thermocouple-rtd-reference', 'company', 'about', 'industries']

posts = json.load(open(os.path.join(SRC, 'posts.json')))
POST_SLUGS = {p['slug'] for p in posts}
LOCAL_SLUGS = set(PAGES) | POST_SLUGS | {'blog'}

# Old production URLs (linked from blog posts) that have an equivalent page here.
PROD_MAP = {
    'blog-archive': '/blog/',
    'cartridge-heaters-product-line': '/cartridge-heaters/',
    'band-heaters': '/mica-band-heaters/',
    'all-mica-band-heater-configurations': '/mica-band-heaters/',
    'standard-mica-band-heaters': '/mica-band-heaters/',
    'ceramic-band-heaters-product-line': '/ceramic-band-heaters/',
    'strip-heaters-product-line': '/strip-heaters/',
    'strip-heaters-options': '/strip-heaters/',
    'industrial-heating-accessories': '/accessories/',
    'industrial-heating-accessories-3': '/accessories/',
    'thermocouple-acc': '/accessories/',
    'temperature-controllers': '/accessories/',
    'thermocouples-rtds-2': '/thermocouples-rtds/',
    'all-thermocouple-rtd-configurations': '/thermocouples-rtds/',
    'thermocouple-codes': '/thermocouple-rtd-reference/',
    'information': '/how-to-order/',
}

# ---------------------------------------------------------------- helpers
def read(name):
    return open(os.path.join(SRC, name), encoding='utf-8').read()

def write(rel, text):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)

def mask(h):
    """Hide <script>/<style> bodies so div counting ignores markup inside them."""
    store = []
    def keep(m):
        store.append(m.group(0))
        return f'\x00{len(store)-1}\x00'
    return re.sub(r'<(script|style)\b.*?</\1>', keep, h, flags=re.S), store

def unmask(h, store):
    return re.sub(r'\x00(\d+)\x00', lambda m: store[int(m.group(1))], h)

def widget_inner(h, marker):
    """Inner HTML of the first div whose opening tag contains `marker`."""
    m, store = mask(h)
    i = m.find(marker)
    start = m.rfind('<div', 0, i)
    open_end = m.find('>', i) + 1
    depth, pos = 1, open_end
    for t in re.finditer(r'<(/?)div\b', m[open_end:]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            pos = open_end + t.start()
            break
    return unmask(m[open_end:pos], store)

def split_assets(fragment):
    """Pull <style>, <script> and font <link>s out of a fragment."""
    styles = re.findall(r'<style[^>]*>(.*?)</style>', fragment, re.S)
    scripts = re.findall(r'<script(?![^>]*\b(?:src=|type=\"application/ld\+json\"))[^>]*>(.*?)</script>', fragment, re.S)
    body = re.sub(r'<style[^>]*>.*?</style>', '', fragment, flags=re.S)
    body = re.sub(r'<script(?![^>]*\b(?:src=|type=\"application/ld\+json\"))[^>]*>.*?</script>', '', body, flags=re.S)
    body = re.sub(r'<link[^>]*(fonts\.googleapis|fonts\.gstatic)[^>]*>\s*', '', body)
    return body.strip(), '\n'.join(s.strip('\n') for s in styles), '\n'.join(s.strip('\n') for s in scripts)

# ---------------------------------------------------------------- assets
downloaded = {}   # source url -> local path ('/images/..')
taken = {}        # local name -> source url
missing = []

def local_for(url):
    if url in downloaded:
        return downloaded[url]
    path = urllib.parse.urlparse(url).path
    name = os.path.basename(path)
    folder = 'files' if name.lower().endswith('.pdf') else 'images'
    rel = f'{folder}/{name}'
    if rel in taken and taken[rel] != url:          # name clash: prefix with yyyy-mm
        parts = path.strip('/').split('/')
        rel = f'{folder}/{parts[-3]}-{parts[-2]}-{name}'
    dest = os.path.join(OUT, rel)
    if not os.path.exists(dest):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        for attempt in range(3):
            r = subprocess.run(['curl', '-sfL', '--max-time', '60', '-o', dest, url])
            if r.returncode == 0:
                break
            time.sleep(1 + attempt)
        else:
            print('  ! missing on source site', url, file=sys.stderr)
            if os.path.exists(dest):
                os.remove(dest)
            downloaded[url] = '/' + rel   # keep a local path so the file can be dropped in later
            missing.append(url)
            return downloaded[url]
    taken[rel] = url
    downloaded[url] = '/' + rel
    return downloaded[url]

UPLOAD_RE = re.compile(
    r'''(?P<url>(?:https?://(?:carlh266\.sg-host\.com|(?:www\.)?thermalcorporation\.com))?/?wp-content/uploads/[^"'\s)<>,?#]+)''')

def rewrite(text):
    # srcset/sizes would pull every thumbnail size; one source is enough.
    text = re.sub(r'\s(srcset|sizes)="[^"]*"', '', text)

    def up(m):
        u = m.group('url')
        if u.startswith('http'):
            full = u
        else:
            full = STAGE + '/' + u.lstrip('/')
        # Staging copies 404 for some files that only exist on production.
        return local_for(full)
    text = text.replace('Image paths are root-relative (/wp-content/uploads/2026/09/...)',
                        'Image paths are root-relative (/images/...)')
    text = UPLOAD_RE.sub(up, text)

    # Staging links -> site-relative.
    text = re.sub(r'https?://carlh266\.sg-host\.com/?', '/', text)

    # Production links to pages we rebuilt -> local.
    def prod(m):
        path = m.group(1) or '/'
        base, _, frag = path.partition('#')
        key = base.strip('/').split('/')[0]
        if key == 'category' or key in PROD_MAP:
            target = PROD_MAP.get(key, '/blog/')
            if key == 'information':
                return '/how-to-order/' + ({'terms': '#terms-and-conditions', 'order': '#how-to-place-an-order'}.get(frag, ''))
            return target + (('#' + frag) if frag and '#' not in target else '')
        slug = path.strip('/').split('/')[0].split('#')[0]
        if slug in LOCAL_SLUGS or path in ('/', ''):
            return path if path.startswith('/') else '/' + path
        return m.group(0)
    text = re.sub(r'https?://(?:www\.)?thermalcorporation\.com(/[^"\s<>]*)?', prod, text)
    return text

# ---------------------------------------------------------------- shared header
home = read('home.html')
header_html = widget_inner(home, 'elementor-element-bd73ebc')
header_body, header_css, header_js = split_assets(header_html)
header_body = rewrite(header_body)
header_body = header_body.replace('<!-- Replace with your WordPress logo URL -->\n      ', '')
write('assets/css/header.css', header_css.strip() + '\n')
write('assets/js/header.js', header_js.strip() + '\n')

BASE_CSS = """/* Base reset (replaces the Hello Elementor theme reset) */
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; line-height: 1.15; }
body { margin: 0; background: #fff; color: #333; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 1rem; line-height: 1.5; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
img { max-width: 100%; height: auto; border-style: none; vertical-align: middle; }
a { color: #c36; background-color: transparent; text-decoration: none; }
a:hover, a:active { color: #336; }
button, input, select, textarea { font: inherit; }
table { border-collapse: collapse; border-spacing: 0; width: 100%; }
.screen-reader-text { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(1px,1px,1px,1px); white-space: nowrap; word-wrap: normal !important; }
.skip-link:focus { clip: auto; width: auto; height: auto; top: 8px; left: 8px; z-index: 100000; padding: 12px 20px; background: #fff; color: #201e1d; font-weight: 700; }
"""
write('assets/css/base.css', BASE_CSS)

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&display=swap">')

FOOTER = (pathlib.Path(__file__).with_name('footer.html')).read_text().rstrip('\n')

def page(title, desc, body, css_files=(), js_files=(), extra_head=''):
    css = '\n'.join(f'  <link rel="stylesheet" href="{c}">' for c in ('/assets/css/base.css', '/assets/css/header.css?v=4', '/assets/css/footer.css', *css_files))
    js = '\n'.join(f'  <script src="{j}"></script>' for j in ('/assets/js/header.js', *js_files))
    meta = f'\n  <meta name="description" content="{htmlmod.escape(desc, quote=True)}">' if desc else ''
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>{meta}
  <link rel="icon" href="/images/favicon.ico">
  {FONTS}
{css}{extra_head}
</head>
<body>
  <a class="skip-link screen-reader-text" href="#content">Skip to content</a>

{header_body}

  <main id="content">
{body}
  </main>

{FOOTER.replace('2026', str(datetime.now().year))}

{js}
</body>
</html>
"""

def meta_of(h):
    title = re.search(r'<title>(.*?)</title>', h, re.S).group(1).strip()
    d = re.search(r'<meta name="description" content="([^"]*)"', h)
    return title, htmlmod.unescape(d.group(1)) if d else ''

# SEO page titles: the WordPress export ends titles in the placeholder
# site name ("My WordPress"), so pages get their own descriptive titles.
PAGE_TITLES = {
 'accessories': 'Heater Accessories, Connectors &amp; Lead Wire | Thermal Corporation',
 'order-form': 'Order Industrial Heaters &amp; Sensors Online | Thermal Corporation',
 'thermocouples-rtds': 'Thermocouples &amp; RTDs, Made in the USA | Thermal Corporation',
 'industries': 'Industries We Serve: Plastics, Packaging &amp; More | Thermal Corporation',
 'sizing-watt-density': 'Heater Sizing &amp; Watt Density Guide | Thermal Corporation',
 'cartridge-heaters': 'Swaged Cartridge Heaters, Made in the USA | Thermal Corporation',
 'strip-heaters': 'Mica Strip Heaters for Platens &amp; Dies | Thermal Corporation',
 'termination-lead-options': 'Heater Termination &amp; Lead Options | Thermal Corporation',
 'company': 'Company: Heater Manufacturer Since 1969 | Thermal Corporation',
 'mica-band-heaters': 'Mica Band Heaters for Barrels &amp; Nozzles | Thermal Corporation',
 'thermocouple-rtd-reference': 'Thermocouple Color Codes &amp; RTD Reference | Thermal Corporation',
 'products': 'Industrial Heaters, Sensors &amp; Controls | Thermal Corporation',
 'resources': 'Heater Resources, Guides &amp; Ordering Help | Thermal Corporation',
 'rectangular-band-heaters': 'Rectangular Band Heaters for Dies &amp; Molds | Thermal Corporation',
 'how-to-order': 'How to Order Heaters &amp; Sensors | Thermal Corporation',
 'about': 'About Us: U.S. Heater Manufacturer Since 1969 | Thermal Corporation',
 'ceramic-band-heaters': 'Ceramic Band Heaters for Extruder Barrels | Thermal Corporation',
 'faq': 'FAQ: Ordering, Terms &amp; Heater Questions | Thermal Corporation',
}

# ---------------------------------------------------------------- pages
for slug in PAGES:
    h = read(f'{slug}.html')
    title, desc = meta_of(h)
    title = PAGE_TITLES.get(slug, re.sub(r'My WordPress', 'Thermal Corporation', title))
    m, _ = mask(h)
    main = m[m.find('id="content"'):m.find('id="site-footer"')]
    wid = re.search(r'elementor-element-(\w+) elementor-widget elementor-widget-html', main).group(1)
    inner = widget_inner(h, f'elementor-element-{wid} elementor-widget elementor-widget-html')
    body, css, js = split_assets(inner)
    body = rewrite(body)
    css = rewrite(css)
    css_files, js_files = [], []
    if css.strip():
        write(f'assets/css/{slug}.css', css.strip() + '\n')
        css_files.append(f'/assets/css/{slug}.css')
    if js.strip():
        write(f'assets/js/{slug}.js', rewrite(js).strip() + '\n')
        js_files.append(f'/assets/js/{slug}.js')
    out = 'index.html' if slug == 'home' else f'{slug}/index.html'
    write(out, page(title, desc, body, css_files, js_files))
    print('page', slug)

# ---------------------------------------------------------------- blog
PER_PAGE = 12
posts.sort(key=lambda p: p['date'], reverse=True)

def strip_tags(s):
    return htmlmod.unescape(re.sub(r'<[^>]+>', '', s)).strip()

def fmt_date(iso):
    d = datetime.fromisoformat(iso)
    return d.strftime('%B ') + str(d.day) + d.strftime(', %Y')

def excerpt(p, n=28):
    txt = strip_tags(p['excerpt']['rendered']) or strip_tags(p['content']['rendered'])
    words = txt.replace('[&hellip;]', '').replace('[…]', '').split()
    return ' '.join(words[:n]) + ('…' if len(words) > n else '')

pages_n = (len(posts) + PER_PAGE - 1) // PER_PAGE
for n in range(1, pages_n + 1):
    chunk = posts[(n - 1) * PER_PAGE: n * PER_PAGE]
    cards = '\n'.join(f"""      <article class="tc-post-card">
        <div class="tc-post-date">{fmt_date(p['date'])}</div>
        <h2 class="tc-post-title"><a href="/{p['slug']}/">{p['title']['rendered']}</a></h2>
        <p class="tc-post-excerpt">{htmlmod.escape(excerpt(p))}</p>
        <a class="tc-post-more" href="/{p['slug']}/" aria-label="Read more about {htmlmod.escape(strip_tags(p['title']['rendered']), quote=True)}">Read more &rarr;</a>
      </article>""" for p in chunk)
    nav = []
    for i in range(1, pages_n + 1):
        href = '/blog/' if i == 1 else f'/blog/{i}/'
        nav.append(f'<span class="tc-page is-current" aria-current="page">{i}</span>' if i == n
                   else f'<a class="tc-page" href="{href}">{i}</a>')
    body = f"""  <div class="tc-blog">
    <header class="tc-blog-head">
      <div class="tc-flame"></div>
      <div class="tc-kicker">Articles &amp; case studies</div>
      <h1>Blog</h1>
      <p>Guides, case studies and engineering notes on band, cartridge and strip heaters, thermocouples and RTDs.</p>
    </header>
    <div class="tc-post-grid">
{cards}
    </div>
    <nav class="tc-pagination" aria-label="Pagination">
      {' '.join(nav)}
    </nav>
  </div>"""
    out = 'blog/index.html' if n == 1 else f'blog/{n}/index.html'
    t = 'Blog – Thermal Corporation' if n == 1 else f'Blog – Page {n} – Thermal Corporation'
    write(out, page(t, 'Articles, guides and case studies from Thermal Corporation.', body, ['/assets/css/blog.css']))
print('blog pages', pages_n)

for p in posts:
    content = p['content']['rendered']
    content = re.sub(r'<!--/?themify_builder_static-->', '', content)
    content = rewrite(content)
    title = p['title']['rendered']
    idx = posts.index(p)
    newer = posts[idx - 1] if idx > 0 else None
    older = posts[idx + 1] if idx + 1 < len(posts) else None
    pn = ''
    if older:
        pn += f'<a class="tc-post-nav-prev" href="/{older["slug"]}/"><span>&larr; Previous</span>{older["title"]["rendered"]}</a>'
    if newer:
        pn += f'<a class="tc-post-nav-next" href="/{newer["slug"]}/"><span>Next &rarr;</span>{newer["title"]["rendered"]}</a>'
    body = f"""  <article class="tc-article">
    <header class="tc-article-head">
      <a class="tc-article-back" href="/blog/">&larr; All articles</a>
      <div class="tc-flame"></div>
      <h1>{title}</h1>
      <div class="tc-post-date">{fmt_date(p['date'])}</div>
    </header>
    <div class="tc-article-body">
{content}
    </div>
    <nav class="tc-post-nav">{pn}</nav>
  </article>"""
    write(f'{p["slug"]}/index.html', page(f'{strip_tags(title)} – Thermal Corporation', excerpt(p, 30), body, ['/assets/css/blog.css']))
print('posts', len(posts))

# Rewrite asset URLs that appear in the shared header css/js too.
for rel in ('assets/css/header.css', 'assets/js/header.js'):
    p = os.path.join(OUT, rel)
    s = open(p, encoding='utf-8').read()
    open(p, 'w', encoding='utf-8').write(rewrite(s))

json.dump(downloaded, open(os.path.join(SRC, 'asset-map.json'), 'w'), indent=1)
print('assets', len(downloaded), 'missing on source', missing)

# ---------------------------------------------------------------- JS-built image paths
# Product pages build <img> src values in JS (IMG + 'MBH-Config' + n + '.jpg'),
# so collect every filename those scripts can produce and fetch any we lack.
def js_image_names(js):
    names = set(re.findall(r"""['"]([\w.-]+\.(?:jpe?g|png|webp|gif))['"]""", js, re.I))
    # 'PREFIX' + c[0] + '.ext' patterns: expand with the codes in the config arrays
    # Data rows look like [511,'ptf',...] or [201,801,'rf',...]; names may join the
    # first one or two codes ('T_RTD-Config' + c[0] + '-' + c[1] + '.jpg').
    rows = re.findall(r"""\[\s*['"]?([\w-]+)['"]?\s*,\s*['"]?([\w-]*)['"]?\s*,""", js)
    for pre in re.findall(r"""['"]([\w-]+)['"]\s*\+\s*\w+\[0\]""", js):
        ext = re.search(r"""['"](\.(?:jpe?g|png|webp|gif))['"]""", js[js.find(pre):])
        ext = ext.group(1) if ext else '.jpg'
        for a, b in rows:
            names.add(f'{pre}{a}{ext}')
            if b.isdigit():
                names.add(f'{pre}{a}-{b}{ext}')
    return names

jsdir = os.path.join(OUT, 'assets/js')
for fn in sorted(os.listdir(jsdir)):
    for name in sorted(js_image_names(open(os.path.join(jsdir, fn), encoding='utf-8').read())):
        if os.path.exists(os.path.join(OUT, 'images', name)):
            continue
        for month in ('2026/09', '2026/10', '2026/11', '2026/08'):
            dest = os.path.join(OUT, 'images', name)
            if subprocess.run(['curl', '-sfL', '--max-time', '60', '-o', dest,
                               f'{STAGE}/wp-content/uploads/{month}/{name}']).returncode == 0:
                print('  js image', fn, name)
                break
            if os.path.exists(dest):
                os.remove(dest)
