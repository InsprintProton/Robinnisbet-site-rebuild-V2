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

## Photos from thephotos.co.uk (optional)

The build can also pull a hand-picked set of photos from the thephotos.co.uk Airtable base, read-only, and add them to the gallery.

1. In the photos base, open the **Photos** table and create a view called **Portfolio**. Filter it to Robin's photos you want on this site (and sort it how you want them ordered; they appear after your own portfolio photos).
2. Edit your Airtable token (airtable.com/create/tokens) so it can also read that base.
3. In Netlify add environment variables `PHOTOS_BASE_ID` (the base's ID, starting `app`), `PHOTOS_TABLE` (`Photos`) and `PHOTOS_VIEW` (`Portfolio`).

Fields used: Title, Description (or Short Description), Image (attachment), Photo ID, Location, Region, Country, Tags, Photographer. Country becomes the Place filter; aspect ratio is worked out from the image itself. Each photo gets a "Find this location" button linking to its page on thephotos.co.uk. If those links 404, tell me and I'll adjust how they're built.

## Work pages

The **Work** menu lists the Norfolk Island book plus eight pages built from `src/work.mjs` (Bounty Story, Norfolk Island Story, the three Edinburgh/NC500 books, Discover Norfolk, thephotos.co.uk, Insprint). To add, remove or reword a page, edit that file. Each entry has a title, sub line, text, bullets, buttons and image links.

Images for these pages go in `public/assets/work/` (see the README.txt in that folder for the exact file names). `npm run fetch-assets` downloads them all from the source sites.

The tile carousel ("page links") at the foot of every page is generated from the same list, plus The Images, About and Contact. Tile titles are teal on a dark overlay: change `--tile-title` in `src/css/style.css`.

## Hosting on Vercel (instead of Netlify)

1. Push the project to GitHub (the `site` folder as the root directory, or the whole repo with `site` as a sub-folder).
2. In Vercel: **Add New > Project**, pick the repo. If the project is inside a `site` folder, click **Root Directory > Edit** and choose `site`.
3. Framework Preset: **Other**. The build settings come from `vercel.json` (build command `npm run build`, output `dist`).
4. Environment Variables: `AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE` (`Images`), `SITE_URL`, optionally `PHOTOS_BASE_ID`, `PHOTOS_TABLE`, `PHOTOS_VIEW`, and `FORM_ENDPOINT` (see below).
5. **Contact form:** Netlify Forms doesn't exist on Vercel. Create a free form at formspree.io, copy its URL (looks like `https://formspree.io/f/abc123`) and set it as `FORM_ENDPOINT`. The form then posts there and shows the thank-you page.
6. Deploy. Test on the `.vercel.app` address, then add the domain under **Settings > Domains**.

## Performance notes
- Fonts are self-hosted (npm `@fontsource/*`, copied to `/fonts` at build) and the two above-the-fold faces are preloaded; no Google Fonts request.
- CSS and JS are minified and content-hashed at build (`/css/style.<hash>.css`), cached for a year.
- LCP per page: Home = first slide image (preloaded per breakpoint); Images/About/Book/Contact/Work = hero banner (resized to a 1800px WebP at build and preloaded); Photo pages = the main photo (`fetchpriority="high"`, not lazy). Everything else below the fold is lazy.
