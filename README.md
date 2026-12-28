# Ad Verbum website

Static site for `https://adverbum.aralel.com`: plain HTML, CSS and JavaScript modules. No build step, no cookies, no
analytics, and no requests to other servers.

| File | What |
| --- | --- |
| `index.html` | Landing page with a playable sample of the game |
| `how-to-play.html`, `faq.html`, `support.html` | Rules and controls, questions, contact and quick fixes |
| `privacy.html`, `terms.html`, `impressum.html`, `delete-data.html` | Legal pages and data deletion |
| `404.html` | Animated page for missing addresses |
| `scripts/word-board.js` | The word board, shared by the sample (`demo.js`) and the 404 page (`lost.js`) |
| `style.css` | All styles. Colors come from `Assets/Scripts/AdVerbumPalette.cs` |
| `sitemap.xml`, `robots.txt`, `llms.txt` | For search engines and language models |
| `assets/` | Icons (from `adverbum-icon-1024.png`), Amazon badge, share image, fonts (Alegreya, Alegreya Sans, Amiri: SIL Open Font License) |

The header and footer are repeated in every page. Change them in all HTML files.

## Preview

    python3 -m http.server 8765 --directory website

Open http://localhost:8765. Paths start with `/`, so the site must be served from the root of a domain. Python does not
show `404.html` for missing pages; open `/404.html` directly.

## Before publishing

1. Have a lawyer review `privacy.html` and `terms.html`. The privacy policy describes the Sentry settings in
   `Assets/Resources/Sentry/SentryOptions.asset` (screenshots, view hierarchy, sessions) and names no fixed retention time.
2. Section 5 DDG asks for the managing director's full name. `impressum.html` has the surname only, like aralel.com.
3. Check that `support@`, `privacy@` and `contact@aralel.com` receive mail.

## Deploy

The site is live at https://adverbum.aralel.com. It is hosted on GitHub Pages (`aralel/ad_verbum_website`) and delivered through
Cloudflare. If you change the host or turn Cloudflare off, or turn on Cloudflare Web Analytics, update "This website" in `privacy.html`.

Cloudflare replaces email addresses with a script. The `<!--email_off-->` comments prevent this, so the addresses in the
Impressum also work without JavaScript. Use them for every new email address.

## When the game changes

- New version: `softwareVersion` in `index.html`, and the version in `faq.html`, `support.html` and `llms.txt`
- New store: add its official badge in both places in `index.html`, and update `faq.html` and `llms.txt`
- New data processing (ads, analytics, relay messages): update `privacy.html` before the release
