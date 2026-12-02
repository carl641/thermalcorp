# Thermal Corporation website

A static HTML/CSS/JS rebuild of the WordPress/Elementor staging site (carlh266.sg-host.com).
It has no WordPress, jQuery or Elementor dependencies, and all images are stored locally.

## Structure

```
index.html                  Home
<slug>/index.html           Pages (products, mica-band-heaters, how-to-order, order-form, …)
blog/index.html, blog/N/    Blog index, 12 posts per page
<post-slug>/index.html      83 blog posts, at the same URLs as the original site
assets/css/base.css         Small reset (replaces the Hello Elementor theme)
assets/css/header.css       Shared header + mega menu
assets/css/<slug>.css       Per-page styles (taken from each page's custom HTML widget)
assets/css/blog.css         Blog index + post layout
assets/js/header.js         Header: mega menu, mobile drawer
assets/js/<slug>.js         Per-page scripts (sliders, configuration tables, order form)
images/                     All images, downloaded from the original site
files/                      PDFs (credit application)
tools/build.py              The script that generated the pages from the saved source HTML
tools/relativize.py         Converts /root/paths to relative paths (run after build.py)
.nojekyll                   Tells GitHub Pages to serve files as-is
```

All links are relative (`../products/`), so the site works from a domain root or a
subfolder, such as a GitHub Pages project site at `https://<user>.github.io/thermalcorp/`.
If you add a page, write links relative to it, or write `/path` links and then run
`python3 tools/relativize.py`.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080/.

## Known gaps carried over from the original site

- These pages are linked from the site but don't exist on the original site either, so they still need to be built: `/quote`, `/contact`, `/request-a-quote` (the product tables link to it with `?config=`), and `/catalog`. Some older internal links, such as `/watt-density-heater-life/` and `/custom-products/`, are also missing.
- `images/BandHeaterSpecs.png`, `images/TC-ColorCodes-1.png` and `images/TC-ColorCodes-2.png` are missing on the original site too (404). The pages already point at these paths, so you can add the files to `images/`.
- Some blog posts link to old thermalcorporation.com pages with no equivalent here (for example `/contact/` and `/request-a-quote`). Those links still point at the live site.
- The order form submits to Jotform (`submit.jotform.com`), the same as the original.
