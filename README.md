# BadAAAS AI — website

A redesign of the BadAAAS AI & Advertising website, rebuilt from scratch as a
fast, static, dependency-free site (vanilla HTML, CSS and JavaScript).

**Business:** BadAAAS AI & Advertising — a dba of Absolute Positive Mental
Attitude III Inc.
**Location:** 1225 Av. Juan Ponce de León, San Juan, 00907, Puerto Rico
**Phone:** [(470) 450-7033](tel:+14704507033)
**Google:** [5.0 from 3 reviews](https://maps.google.com/?cid=3277925989623701710)

## Pages

| Path | File | Notes |
| --- | --- | --- |
| `/` | `index.html` | Home — offer, proof, results, pricing, reviews, FAQ, contact |
| `/privacy/` | `privacy/index.html` | Privacy Policy — reproduced word for word |
| `/terms/` | `terms/index.html` | Terms of Service — reproduced word for word |

## Structure

```
index.html               Home page
privacy/index.html       Privacy Policy
terms/index.html         Terms of Service
assets/css/styles.css    Design system + all component styles
assets/js/main.js        Navigation, reveal-on-scroll, form handling
assets/fonts/*.woff2     Self-hosted variable fonts (Archivo, Inter)
images/source/           Original business imagery (logos, founders, results)
favicon.svg              Primary favicon (also favicon-32.png / favicon-180.png)
```

## Design

- **Palette:** warm paper (`#f7f5f1`) and deep ink (`#10151a`) with a single
  signal accent, `#ff4d14`, reserved for actions. No gradients or glass effects.
- **Type:** Archivo (display, 600–900) paired with Inter (text, 400–700), both
  self-hosted as latin-subset variable fonts.
- **Primary action:** *Book a strategy call* — used in the header, hero, after
  the services, in every pricing card, in the contact form and in the mobile bar.
  *Call (470) 450-7033* is the quieter secondary action.
- Mobile first, WCAG AA contrast, 44px minimum tap targets, one `h1` per page,
  semantic landmarks, visible focus rings, and `prefers-reduced-motion` support.

## Forms

Both forms (the free visibility report and the contact form) post to LeadrVision:

```
POST https://vision.leadrai.com/api/forms/a9f9def7d010adc9410422cad7429792
```

Each form includes `_form`, `_page` (set to `window.location.href` on load) and a
`_gotcha` honeypot. Submissions work with plain HTML (returning to the page with
`?submitted=1`) and are progressively enhanced with `fetch()`, which shows the
confirmation inline when the API replies `{"ok": true}`.

## Local preview

No build step. Serve the directory over HTTP:

```sh
python3 -m http.server 8000
```
