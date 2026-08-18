# ProEko Consulting

Static marketing site for ProEko Consulting — photovoltaics and construction
services. No build step, no dependencies to install: it is plain HTML, CSS and
JavaScript served as files.

## Running locally

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/>.

Opening the `.html` files directly via `file://` mostly works, but relative
paths and the Swiper gallery behave better over HTTP.

## Pages

| File                | Purpose                                                     |
| ------------------- | ----------------------------------------------------------- |
| `index.html`        | Landing page — chooser between the two areas of business     |
| `fotowoltaika.html` | Photovoltaics: offer, carousel, contact form                 |
| `budowlanka.html`   | Construction: services tabs, gallery carousel, contact form  |

## Layout

```
assets/
  css/
    tokens.css        Palette, type scale, base rules. Load first.
    navbar.css        Shared site navigation.
    contact.css       Shared contact section + footer.
    landing.css       index.html only.
    fotowoltaika.css  fotowoltaika.html only.
    budowlanka.css    budowlanka.html only.
  js/
    navbar.js         Shrinks the fixed navbar on scroll. Used by all pages.
    services.js       Services tab list + gallery carousel. budowlanka.html only.
  img/                Optimized photos, grouped by page.
  vendor/swiper-5.4.5/  Vendored Swiper. Pinned; do not edit in place.
tools/
  optimize_images.py  Resizes and recompresses assets/img.
```

Bootstrap 5.3.3 and Font Awesome 6.5.2 load from jsDelivr with subresource
integrity hashes. If you bump either version you must regenerate the `integrity`
attribute or the browser will refuse the file:

```sh
curl -fsSL <url> | openssl dgst -sha384 -binary | openssl base64 -A
```

There is no templating, so the `<nav>` block and the contact section are
duplicated across pages. When you change one, change the others to match.

## Images

`tools/optimize_images.py` caps each image at roughly twice the CSS box it is
displayed in and recompresses it as progressive JPEG. It rewrites files in
place; git holds the originals, so `git checkout -- assets/img` undoes a run.

```sh
python tools/optimize_images.py --dry-run   # report only
python tools/optimize_images.py             # apply
```

Requires Pillow (`pip install pillow`). Re-run it after adding new photos, and
update the `CAPS` table in that file if a new image is displayed at a different
size.

## Known gaps

These need a decision from the site owner, not a code change:

- **The contact form has no backend.** Both forms post to
  `https://formspree.io/f/YOUR_FORM_ID`, a placeholder. Sign up for a form
  service (Formspree, Netlify Forms, Basin) and replace that URL in both
  `fotowoltaika.html` and `budowlanka.html`, or point it at your own handler.
  Until then, submitting the form fails.
- **Contact details are placeholders.** `adres@email.com` in particular is not a
  real address. The phone number and street address should be confirmed.
- **Social links point at the bare networks** (`facebook.com`, `twitter.com`,
  `instagram.com`) because no company profiles were listed. Fill in the real
  profile URLs or remove the icons.
- **`<link rel="canonical">` uses `https://example.com`.** Replace with the real
  domain before launch, along with the `og:image` paths, which should be
  absolute URLs for social previews to work.
- **Some body copy is placeholder marketing text.** The original was lorem
  ipsum; it has been replaced with plausible Polish copy, but it describes the
  business generically and should be reviewed by someone who knows it.
