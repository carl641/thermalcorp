"""Convert root-relative URLs ("/images/x.jpg") to paths relative to each file,
so the site works when served from a subfolder (e.g. GitHub Pages project sites).

usage: python3 tools/relativize.py [site_dir]
"""
import os, re, sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..'))
SKIP = {'.git', 'tools'}

def prefix_for(depth):
    return '../' * depth if depth else './'

def fix_html(text, depth):
    pre = prefix_for(depth)
    # href="/x", src="/x", action="/x" -- but not protocol-relative "//host"
    return re.sub(r'''(\b(?:href|src|action|poster)=["'])/(?!/)''', lambda m: m.group(1) + pre, text)

def fix_js(text, depth):
    pre = prefix_for(depth)
    # String literals that start with a site path: '/images/', "/mica-band-heaters/"
    text = re.sub(r'''(['"])/(?=[A-Za-z0-9_-])''', lambda m: m.group(1) + pre, text)
    # href="/..." inside HTML built in JS strings
    return fix_html(text, depth)

# Which page uses which per-page script (they are page-specific; header.js is shared
# and must not contain site paths).
js_depth = {}
changed = 0
for dirpath, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP]
    for fn in files:
        if not fn.endswith('.html'):
            continue
        path = os.path.join(dirpath, fn)
        depth = os.path.relpath(dirpath, ROOT).count(os.sep) + (0 if dirpath == ROOT else 1)
        text = open(path, encoding='utf-8').read()
        for js in re.findall(r'src="/assets/js/([\w-]+\.js)"', text):
            if js != 'header.js':
                js_depth.setdefault(js, set()).add(depth)
        new = fix_html(text, depth)
        if new != text:
            open(path, 'w', encoding='utf-8').write(new)
            changed += 1

jsdir = os.path.join(ROOT, 'assets', 'js')
for js, depths in js_depth.items():
    if len(depths) != 1:
        sys.exit(f'{js} is used at several folder depths {depths}; cannot relativize safely')
    path = os.path.join(jsdir, js)
    text = open(path, encoding='utf-8').read()
    new = fix_js(text, depths.pop())
    if new != text:
        open(path, 'w', encoding='utf-8').write(new)
        changed += 1

# CSS url(/...) is relative to the CSS file (assets/css/ -> ../../)
cssdir = os.path.join(ROOT, 'assets', 'css')
for fn in os.listdir(cssdir):
    path = os.path.join(cssdir, fn)
    text = open(path, encoding='utf-8').read()
    new = re.sub(r'''url\((['"]?)/(?!/)''', r'url(\1../../', text)
    if new != text:
        open(path, 'w', encoding='utf-8').write(new)
        changed += 1

print('files changed:', changed)
