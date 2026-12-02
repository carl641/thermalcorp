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
assets/css/contact.css      Contact (/contact/) and quote request (/quote-request/) pages
assets/css/blog.css         Blog index + post layout
assets/js/header.js         Header: mega menu, mobile drawer
assets/js/<slug>.js         Per-page scripts (sliders, configuration tables, order form)
images/                     All images, downloaded from the original site
files/                      PDFs (credit application)
tools/build.py              The script that generated the pages from the saved source HTML
```

Links are root-relative (`/products/`), so serve the folder from a web root.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080/.

## Known gaps carried over from the original site

- `images/BandHeaterSpecs.png`, `images/TC-ColorCodes-1.png` and `images/TC-ColorCodes-2.png` are missing on the original site too (404). The pages already point at these paths, so you can add the files to `images/`.
- Some blog posts link to old thermalcorporation.com pages with no equivalent here (for example `/contact/` and `/request-a-quote`). Those links still point at the live site.
- `/contact/` and `/quote-request/` embed Jotform forms (251264105006039 and 251263937496165).
- The order form submits to Jotform (`submit.jotform.com`), the same as the original.
