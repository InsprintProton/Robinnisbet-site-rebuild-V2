# Robin Nisbet portfolio: static site

Photos live in Airtable (base **Robin Nisbet Portfolio**, table **Images**). `npm run build` pulls them, resizes them to WebP and writes a static site to `dist/`. Netlify runs the build.

## One-time setup

1. **Push to GitHub.** Create a repo, then `git init`, commit and push this folder.
2. **Airtable token.** At airtable.com/create/tokens make a personal access token with the scope `data.records:read` and access to the Robin Nisbet Portfolio base.
3. **Netlify.** New site > Import from Git > pick the repo. The build settings come from `netlify.toml`. Under *Site configuration > Environment variables* add:
   - `AIRTABLE_TOKEN` = your token
   - `AIRTABLE_BASE_ID` = `appQZOQK8UXdwTywB`
   - `AIRTABLE_TABLE` = `Images`
   - `SITE_URL` = `https://www.robinnisbet.com`
4. **Page images.** Header photos, portraits and book pages come from the old site. While WordPress is still online, run once locally:
   ```
   npm install
   npm run fetch-assets
   ```
   then commit `public/assets/`. The new site then no longer depends on WordPress.
5. **Attach the photos in Airtable.** Select the *Source URL* column, copy, and paste into the *Image* column. The build uses the attachment when present and falls back to *Source URL*, but those links die when WordPress is switched off.
6. **Contact form.** It uses Netlify Forms. After the first deploy, set the notification email under *Forms > contact > Settings*.
7. **Domain.** Add `www.robinnisbet.com` under *Domain management*. Old `/portfolio_page/<slug>/` links redirect to `/images/<slug>/` automatically.

## Day to day

- **Add or edit a photo:** change the Airtable row, then trigger a Netlify deploy. For automatic rebuilds create a Netlify *build hook* and call it from an Airtable automation ("when record created/updated" > "Run script" with a `fetch(hookUrl, {method:'POST'})`).
- **Homepage slider:** tick **Home Slider** on a photo. Panoramic (3:1) photos appear in the desktop slider and Square (1:1) photos in the mobile slider. Other ratios are ignored. Order follows **Sort Order**.
- **Gallery filters** are generated from the Aspect Ratio, Places and Styles fields. A new Place or Style option in Airtable adds a new filter button.
- **Page text** is in `src/content.mjs`. Partner links for the footer are there too. Layout lives in `scripts/build.mjs`, styling in `src/css/style.css`.

## Preview without Airtable

`npm install && npm run build:sample && npm run serve` builds the whole site from `data/sample.json` with placeholder images.

## Notes

- The original homepage sliders included 4 images that aren't in the portfolio (New York panorama, one Scotland panorama, Edinburgh Castle dusk, Kelpies). Add them as rows in Airtable with Home Slider ticked if you want them back.
- Some photos have numeric slugs inherited from WordPress. Edit the Slug in Airtable to tidy them (old URLs would then need a redirect in `netlify.toml`).
- Edition notes keep their original wording (including typos). Fix them in Airtable.
- rebuild
