# iptvmaple.com

Static website for IPTV Maple. Plain HTML, CSS and JavaScript, no build step.

## Pages
- `index.html` – home (hero, pricing, devices, steps, comparison, features, FAQ, sports, coverage, reseller)
- `free-trial.html` – free trial and order form
- `setup-guide.html` – device setup instructions
- `contact.html` – contact form
- `terms.html`, `privacy.html`, `refund.html` – legal pages
- `404.html`

## Editing common things
- **Prices**: `PRICES` at the top of `assets/main.js` (1 to 10 devices). The "from $9" mentions live in `index.html`.
- **Support email**: search for `support@iptvmaple.com`.
- **Colours**: CSS variables at the top of `assets/styles.css`.
- Forms open the visitor's email app with the request filled in (no server needed).

## Deploy
Hosted on Cloudflare Pages, connected to this repo. Every push to `main` deploys automatically.
Build settings: no build command, output directory `/` (the repo root).
