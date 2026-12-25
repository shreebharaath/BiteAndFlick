# Bite & Flick — Version 1

A mobile-friendly Chennai food + movie discovery website built with HTML, CSS and vanilla JavaScript. The static frontend is designed for GitHub Pages. Google Sheets is the content store, Apps Script provides a lightweight JSON API, and Google Drive is the media library.

## Included

- `index.html`, `styles.css`, `app.js` — responsive discovery website.
- `Code.gs` — Google Apps Script backend.
- `demo-data.csv` — starter content you can review/import.
- Demo mode works immediately with bundled sample content; no backend setup required to preview.

## 1. Preview locally

1. Unzip the package.
2. Open `index.html` in Chrome/Edge.
3. Search, switch Food/Movies, filter by area and budget, and open a card.
4. The initial version uses sample data. Some sample names, prices, ratings and descriptions are illustrative/editorial starter content. Verify all details before publishing.

For a local web server, from this folder run `python -m http.server 8000` and open `http://localhost:8000`.

## 2. Set up Google Sheets + Apps Script

1. Sign in to the Google account that will own the project.
2. Open <https://script.google.com> and create a new standalone project named `Bite & Flick Backend`.
3. Replace the contents of `Code.gs` with the supplied `Code.gs`.
4. Save, select `setupBiteAndFlick` and click **Run**. Authorize the requested Sheets and Drive access.
5. Open **Executions** or the execution log to get the generated spreadsheet and Drive folder URLs. The spreadsheet contains `Places`, `Submissions`, and `Settings` tabs.
6. Run `seedDemoData` once to insert the starter entries.
7. In Apps Script choose **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy and authorize.
8. Copy the Web app URL ending in `/exec`.

Security note: the GET endpoint is public and read-only. The optional POST endpoint accepts suggestions and writes them as Pending; do not add private customer information. For a commercial launch, add spam protection, validation/rate limiting and an authenticated admin workflow.

## 3. Connect the website to the backend

In `app.js`, replace:

```js
const API_URL = "";
```

with the deployed Apps Script `/exec` URL:

```js
const API_URL = "https://script.google.com/macros/s/DEPLOYMENT_ID/exec";
```

Save and test locally. The website uses a JSONP callback to read published rows from the `Places` sheet without a cross-origin fetch dependency. If the endpoint is unavailable, it falls back to bundled demo content.

## 4. Manage content

Edit the `Places` sheet. Keep the header names exactly as created. Set `published` to `TRUE` to show an item, or `FALSE` to hide it.

| Column | Purpose |
|---|---|
| id | Unique value, e.g. F005 / M005 |
| type | `food` or `movie` |
| name | Restaurant / film title |
| area | Chennai locality or OTT / Rewatch |
| category | Cuisine or genre |
| price | Approximate spend per person / indicative movie budget |
| rating | Editorial rating or clearly attributed rating |
| tag | Short badge text |
| description | Short card summary |
| address | Place / availability information |
| hours | Opening time / movie runtime |
| image | Public image URL |
| video | Public video or trailer URL (optional) |
| review | Longer review shown in details |
| published | TRUE / FALSE |

### Media workflow

- Upload original photos and videos to the Drive folder created by setup.
- For images/videos you intend to embed publicly, configure the file's general access as **Anyone with the link – Viewer**.
- Use a stable direct image URL in the `image` cell. Google Drive share links are not always direct image URLs; for a simple V1, use a publicly hosted image URL or generate an appropriate direct image URL and test it.
- Use a YouTube public/unlisted video URL in `video`. The detail panel opens the link.
- Use original photos or media you have permission to publish. Do not copy film posters or copyrighted promotional images without permission.

## 5. Publish on GitHub Pages

1. Create a GitHub repository named `bite-and-flick`.
2. Upload `index.html`, `styles.css`, `app.js` to the repository root.
3. Commit to the `main` branch.
4. Go to **Settings → Pages**.
5. Under Build and deployment select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and open the URL shown in Pages settings.

The site is static and does not need a build step. Never put passwords, API keys or private tokens in frontend JavaScript.

## 6. Demo content caveats

The included 8 sample cards demonstrate the UI only. They are not live inventory, live ticket prices, verified current opening hours, or a claim of a current rating. Confirm business addresses, pricing, opening hours, movie availability and ratings before sharing publicly. For real movie showtimes/tickets, integrate a licensed data/booking partner rather than scraping.

## 7. Budget plan (₹5,000 cap)

| Item | Planned spend |
|---|---:|
| GitHub Pages | ₹0 |
| Google Sheets / Apps Script / Drive within available quotas | ₹0 |
| Domain (optional) | ₹800–₹1,200 |
| Original photos / basic creator expenses | ₹1,000 |
| Initial local promotion | ₹1,500 |
| Contingency | ₹1,300 |
| **Maximum planned** | **₹5,000** |

Keep the first launch free on the default GitHub Pages URL. Buy a domain only after validating interest. Google quotas and policies can change; this architecture is suitable for a small pilot, not high traffic or sensitive data.

## V1 scope and limitations

Included: responsive site, food/movie category tabs, text search, area and budget filters, detail view, image and video link support, Sheets-backed content, demo fallback.

Not included yet: user accounts, comments, live restaurant availability, live cinema schedules, payments, booking, location-based maps, automated social posting, analytics dashboard, or a secure admin portal. Manage content directly in Sheets for the pilot.
