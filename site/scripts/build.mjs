// Static site build: reads photos from Airtable, processes images, writes dist/.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { site, partners, img, copy } from '../src/content.mjs';
import { work } from '../src/work.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const CACHE = path.join(ROOT, '.cache');
const SAMPLE = process.argv.includes('--sample');
// Contact form: set FORM_ENDPOINT (e.g. a Formspree URL) when hosting somewhere without Netlify Forms, such as Vercel.
const FORM_ENDPOINT = process.env.FORM_ENDPOINT || '';
try { process.loadEnvFile?.(path.join(ROOT, '.env')); } catch {}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const paras = (text) => String(text || '').split(/\n\s*\n/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
const write = async (rel, content) => { const f = path.join(DIST, rel); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, content); };

// ---------- data ----------
async function fetchAirtable(baseId, table, view) {
  const { AIRTABLE_TOKEN } = process.env;
  if (!AIRTABLE_TOKEN || !baseId) throw new Error('Set AIRTABLE_TOKEN and AIRTABLE_BASE_ID, or run "npm run build:sample".');
  const out = []; let offset;
  do {
    const u = new URL(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`);
    u.searchParams.set('pageSize', '100');
    if (view) u.searchParams.set('view', view);
    if (offset) u.searchParams.set('offset', offset);
    const res = await fetch(u, { headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` } });
    if (!res.ok) throw new Error(`Airtable ${res.status} (${table}${view ? ', view ' + view : ''}): ${await res.text()}`);
    const j = await res.json(); out.push(...j.records); offset = j.offset;
  } while (offset);
  return out;
}

const list = (v) => (Array.isArray(v) ? v : String(v || '').split(','))
  .map((x) => String(x).trim()).filter((x) => x && !/^rec[A-Za-z0-9]{14}$/.test(x));
const caseSlug = (s) => String(s).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PHOTOS_SITE = 'https://www.thephotos.co.uk';

function fromPortfolio(f) {
  return {
    title: f.Title, slug: f.Slug, desc: f.Description || '', ratio: f['Aspect Ratio'] || '',
    places: f.Places || [], styles: f.Styles || [], tags: list(f.Tags),
    note: f['Edition Note'] || '', slider: !!f['Home Slider'], order: f['Sort Order'] ?? 9999,
    attachment: f.Image?.[0], srcUrl: f['Source URL'],
  };
}
// A record from the thephotos.co.uk base (read-only, filtered by an Airtable view).
function fromPhotosSite(f, i) {
  const id = String(f['Photo ID'] ?? '').trim();
  const loc = list(f.Location)[0], region = list(f.Region)[0], country = list(f.Country);
  const who = list(f.Photographer)[0] || 'Robin Nisbet';
  const att = Array.isArray(f.Image) ? f.Image[0] : undefined;
  return {
    title: f.Title, slug: slugify(`${f.Title || ''} ${id}`), desc: f.Description || f['Short Description'] || '', ratio: '',
    places: country, styles: [], tags: list(f.Tags), note: '', slider: false, order: 10000 + i,
    attachment: att, srcUrl: undefined, sampleRatio: f._sample,
    locationLine: [loc, region, country[0]].filter(Boolean).join(', '),
    photoUrl: id ? `${PHOTOS_SITE}/${id}/${[f.Title, loc, region, country[0], who].filter(Boolean).map(caseSlug).join('-')}` : '',
  };
}

async function loadPhotos() {
  const read = async (f) => JSON.parse(await fs.readFile(path.join(ROOT, f), 'utf8'));
  const main = SAMPLE ? await read('data/sample.json') : await fetchAirtable(process.env.AIRTABLE_BASE_ID, process.env.AIRTABLE_TABLE || 'Images');
  const own = main.map((r) => fromPortfolio(r.fields)).filter((p) => p.title && p.slug).sort((a, b) => a.order - b.order);
  let extra = [];
  if (SAMPLE) extra = await read('data/sample-photos.json');
  else if (process.env.PHOTOS_BASE_ID) extra = await fetchAirtable(process.env.PHOTOS_BASE_ID, process.env.PHOTOS_TABLE || 'Photos', process.env.PHOTOS_VIEW || 'Portfolio');
  const taken = new Set(own.map((p) => p.slug));
  const imported = extra.map((r, i) => fromPhotosSite(r.fields, i)).filter((p) => p.title && p.slug).map((p) => {
    while (taken.has(p.slug)) p.slug += '-x'; taken.add(p.slug); return p;
  });
  if (imported.length) console.log(`  + ${imported.length} photos imported from the thephotos.co.uk base`);
  return [...own, ...imported];
}

// ---------- images ----------
const SAMPLE_DIMS = { Square: [1400, 1400], Panoramic: [2400, 800], Landscape: [2100, 1400], Portrait: [1050, 1400] };
async function placeholder(p) {
  const [w, h] = SAMPLE_DIMS[(p.ratio || p.sampleRatio || '').split(' ')[0]] || [2100, 1400];
  const hue = parseInt(crypto.createHash('md5').update(p.slug).digest('hex').slice(0, 4), 16) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},35%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},40%,28%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  return sharp(Buffer.from(svg)).jpeg().toBuffer();
}
async function getSource(p) {
  if (SAMPLE) return placeholder(p);
  const url = p.attachment?.url || p.srcUrl;
  if (!url) return null;
  const file = path.join(CACHE, crypto.createHash('sha1').update(p.attachment?.id || url).digest('hex'));
  try { return await fs.readFile(file); } catch {}
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${p.title}: HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(CACHE, { recursive: true }); await fs.writeFile(file, buf);
  return buf;
}
async function processPhoto(p) {
  const buf = await getSource(p);
  if (!buf) { console.warn(`  ! No image for "${p.title}" - skipped`); return false; }
  const base = sharp(buf).rotate();
  const large = await base.clone().resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const thumb = await base.clone().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
  await write(`img/${p.slug}-2000.webp`, large.data); await write(`img/${p.slug}-900.webp`, thumb.data);
  if (!p.ratio) { const r = large.info.width / large.info.height; p.ratio = r >= 2.4 ? 'Panoramic (3:1)' : Math.abs(r - 1) < 0.1 ? 'Square (1:1)' : r > 1 ? 'Landscape (3:2)' : 'Portrait (3:4)'; }
  Object.assign(p, { w: large.info.width, h: large.info.height, tw: thumb.info.width });
  return true;
}
async function pool(items, n, fn) {
  let i = 0; const results = new Array(items.length);
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; results[k] = await fn(items[k]); } }));
  return results;
}

// ---------- templates ----------
const navTop = [['/', 'Home'], ['/images/', 'Images'], ['/about/', 'About'], ['/work/', 'Work'], ['/contact/', 'Contact']];
const isActive = (h, p) => h === p || (h === '/work/' ? p.startsWith('/work/') || p === '/norfolk-island-book/' : h !== '/' && p.startsWith(h));
const CHEV_DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const navHtml = (p) => `<nav id="nav" aria-label="Main">${navTop.map(([h, l]) => h === '/work/'
  ? `<div class="has-sub"><a href="${h}"${isActive(h, p) ? ' aria-current="page"' : ''}>${l}</a><button class="sub-toggle" type="button" aria-expanded="false" aria-controls="work-menu" aria-label="Show Work pages">${CHEV_DOWN}</button><ul class="subnav" id="work-menu">${work.map((w) => `<li><a href="${w.path}"${w.path === p ? ' aria-current="page"' : ''}>${esc(w.nav)}</a></li>`).join('')}</ul></div>`
  : `<a href="${h}"${isActive(h, p) ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
const pageUrls = [];
const searchText = (p) => norm([p.title, ...p.tags, ...p.places, ...p.styles, p.locationLine, p.ratio.split(' ')[0], p.desc.replace(/\s+/g, ' ').slice(0, 300)].filter(Boolean).join(' '));
const SEARCH_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
let CSS_URL = '/css/style.css', JS_URL = '/js/main.js', FONT_PRELOAD = [];
let pending = []; // <link rel=preload> tags for the page being built (read and cleared by layout)
const heroMap = new Map(); // original hero URL -> optimised webp URL
let logoDims = {};
let haveAssets = new Set(), workFiles = new Set();
let logoFile = null, logoLight = null; // from public/assets/logo.* (dark) and logo-light.* (for the dark footer)

function layout({ title, description, path: p, body, image, noTiles }) {
  pageUrls.push(p);
  const og = image ? `${site.url}${image}` : '';
  return `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.url}${p}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${site.url}${p}">${og ? `<meta property="og:image" content="${og}"><meta name="twitter:card" content="summary_large_image">` : ''}
${FONT_PRELOAD.map((u) => `<link rel="preload" as="font" type="font/woff2" href="${u}" crossorigin>`).join('')}${pending.splice(0).join('')}
<link rel="stylesheet" href="${CSS_URL}">
</head><body>
<a class="skip" href="#main">Skip to content</a>
<div class="search-bar" id="search-bar" hidden><div class="search-inner"><form role="search" action="/images/" method="get">${SEARCH_ICON}<input type="search" name="q" placeholder="Search images" aria-label="Search images" autocomplete="off"><button type="button" class="search-close" aria-label="Close search">&times;</button></form></div><div class="search-results" aria-live="polite"></div></div>
<header class="site-header">
  ${logoFile ? `<a class="brand" href="/" aria-label="Robin Nisbet, home"><img src="/assets/${logoFile}" alt="Robin Nisbet ${esc(site.tagline)}" ${dim(logoFile, 28)}></a>` : `<a class="brand brand--text" href="/">Robin Nisbet</a>`}
  <div class="header-right">${navHtml(p)}<button class="search-toggle" type="button" aria-label="Search" aria-expanded="false" aria-controls="search-bar" hidden>${SEARCH_ICON}</button><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><span></span><span></span></button></div>
</header>
<main id="main">${body}</main>${noTiles ? '' : tilesSection(p)}
<footer class="site-footer">
  <div class="foot-grid">
    <div>${logoFile ? `<img class="foot-logo${logoLight ? '' : ' foot-logo--invert'}" src="/assets/${logoLight || logoFile}" alt="Robin Nisbet" ${dim(logoLight || logoFile, 30)}>` : `<p class="foot-brand">Robin Nisbet</p>`}<p>${esc(site.tagline)}</p></div>
    <nav aria-label="Footer">${navTop.map(([h, l]) => `<a href="${h}"${isActive(h, p) ? ' aria-current="page"' : ''}>${l}</a>`).join('')}<a href="${site.instagram}" rel="noopener">Instagram ${esc(site.instagramHandle)}</a></nav>
    <div><p class="foot-label">Partners</p><ul class="partners">${partners.map((x) => `<li>${x.url ? `<a href="${x.url}" rel="noopener">${esc(x.name)}</a>` : esc(x.name)}</li>`).join('')}</ul></div>
  </div>
  <p class="copy">© ${new Date().getFullYear()} Robin Nisbet. All images are copyright Robin Nisbet and may not be used without permission.</p>
</footer>
<script src="${JS_URL}" defer></script>
</body></html>`;
}

const asset = (f) => `/assets/${f}`;
const dim = (f, h) => { const d = logoDims[f]; return d ? `width="${Math.round((h * d.w) / d.h)}" height="${h}"` : `height="${h}"`; };
const heroAt = (src0, title, sub, cls = '') => { const src = heroMap.get(src0) || src0; if (heroMap.has(src0)) pending.push(`<link rel="preload" as="image" href="${src}" fetchpriority="high">`); return heroHtml(src, title, sub, cls); };
const heroHtml = (src, title, sub, cls = '') => `<section class="page-hero${cls ? ' ' + cls : ''}"${src ? ` style="--hero:url('${src}')"` : ''}><div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></section>`;
const hero = (image, title, sub) => heroAt(asset(image), title, sub);
const imgTag = (p, { sizes = '100vw', eager = false } = {}) =>
  `<img src="/img/${p.slug}-900.webp" srcset="/img/${p.slug}-900.webp ${p.tw}w, /img/${p.slug}-2000.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p.title)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

function slider(list, cls, label) {
  if (!list.length) return '';
  const f = list[0], media = cls.includes('square') ? '(max-width:767px)' : '(min-width:768px)';
  pending.push(`<link rel="preload" as="image" media="${media}" imagesrcset="/img/${f.slug}-900.webp ${f.tw}w, /img/${f.slug}-2000.webp ${f.w}w" imagesizes="100vw" fetchpriority="high">`);
  return `<div class="slider ${cls}" data-slider role="region" aria-roledescription="carousel" aria-label="${label}"><div class="slider-frame"><div class="slides">${list.map((p, i) =>
    `<a class="slide${i ? '' : ' is-active'}" href="/images/${p.slug}/"${i ? ' aria-hidden="true" tabindex="-1"' : ''}>${imgTag(p, { sizes: '100vw', eager: i === 0 })}</a>`).join('')}</div></div>
  <div class="dots">${list.map((p, i) => `<button type="button" aria-label="Show ${esc(p.title)}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div></div>`;
}
const testimonials = (list, bg) => !list?.length ? '' : `<section class="testimonials" data-testimonials aria-roledescription="carousel" aria-label="Testimonials">${bg ? `<img src="/img/${bg.slug}-2000.webp" alt="" loading="lazy" decoding="async" width="${bg.w}" height="${bg.h}">` : ''}<div class="wrap"><div class="t-viewport" aria-live="polite">${list.map((t, i) => `<figure class="t-slide${i ? '' : ' is-active'}" style="margin:0"${i ? ' aria-hidden="true"' : ''}><span class="t-mark" aria-hidden="true">&ldquo;</span><blockquote>${esc(t.text)}</blockquote><figcaption class="t-name">- ${esc(t.name)}</figcaption></figure>`).join('')}</div>
<div class="t-ctrl"><button type="button" data-t-prev aria-label="Previous testimonial"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" data-t-next aria-label="Next testimonial"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div></section>`;
const CHEV_L = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', CHEV_R = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const strip = (list, label, cls = '') => {
  const sizes = cls ? '(max-width:640px) 86vw, (max-width:1100px) 50vw, 420px' : '(max-width:700px) 80vw, 600px';
  return `<div class="carousel" data-carousel><button type="button" class="car-btn car-prev" aria-label="Scroll left" hidden>${CHEV_L}</button><ul class="strip${cls ? ' ' + cls : ''}" aria-label="${label}" tabindex="0">${list.map((p) => `<li><a href="/images/${p.slug}/">${imgTag(p, { sizes })}<span>${esc(p.title)}</span></a></li>`).join('')}</ul><button type="button" class="car-btn car-next" aria-label="Scroll right" hidden>${CHEV_R}</button></div>`;
};

const tileSrc = (w) => (w.custom ? (haveAssets.has(w.tile) ? `/assets/${w.tile}` : '') : w.hero && workFiles.has(w.hero.f) ? `/assets/work/${w.hero.f}` : '');
const pageAsset = (f) => (haveAssets.has(f) ? `/assets/${f}` : '');
const tileMap = new Map(); // original tile image URL -> 700px webp
const thumbMap = new Map(); // work gallery image URL -> 360px webp
const tileList = () => [
  { href: '/images/', title: 'The Images', sub: 'Fine art landscape photography', src: pageAsset(img.heroImages) },
  { href: '/about/', title: 'About', sub: 'Photographer, designer, publisher', src: pageAsset(img.heroAbout) },
  ...work.map((w) => ({ href: w.path, title: w.nav, sub: w.sub || 'Photography book', src: tileSrc(w) })),
  { href: '/contact/', title: 'Contact', sub: 'Get in touch', src: pageAsset(img.heroContact) },
];
const tileLi = (t) => `<li><a class="pcard" href="${t.href}"><div class="pcard-img">${t.src ? `<img src="${tileMap.get(t.src) || t.src}" alt="" loading="lazy" decoding="async">` : ''}<div class="pcard-view">View</div></div><div class="pcard-body"><strong>${esc(t.title)}</strong>${t.sub ? `<div>${esc(t.sub)}</div>` : ''}</div></a></li>`;
const tilesSection = (p) => `<section class="tiles-band" aria-labelledby="explore-h"><div class="wrap tiles-section"><h2 id="explore-h" class="tiles-title">Explore more</h2><div class="carousel" data-carousel><button type="button" class="car-btn car-prev" aria-label="Scroll left" hidden>${CHEV_L}</button><ul class="strip strip--tiles" tabindex="0">${tileList().filter((t) => t.href !== p).map(tileLi).join('')}</ul><button type="button" class="car-btn car-next" aria-label="Scroll right" hidden>${CHEV_R}</button></div></div></section>`;

function workPage(w) {
  const ok = (o) => o && workFiles.has(o.f);
  const src = (o) => `/assets/work/${o.f}`;
  const galleryHtml = () => {
    const items = [w.lead, ...(w.gallery || [])].filter(ok).map((o, k) => ({ full: src(o), thumb: thumbMap.get(src(o)) || src(o), alt: `${w.title} (${k + 1})` }));
    const MIN = 5; // pad with grey placeholders until real images are added
    for (let k = items.length; k < MIN; k++) items.push({ full: '/img/placeholder.svg', thumb: '/img/placeholder.svg', alt: `Placeholder image ${k + 1}`, ph: true });
    return `<div class="gv" data-gallery aria-roledescription="carousel" aria-label="${esc(w.title)} image gallery"><div class="gv-stage"><img src="${items[0].full}" alt="${esc(items[0].alt)}" width="1600" height="1200" decoding="async"><button type="button" class="gv-nav gv-prev" aria-label="Previous image">${CHEV_L}</button><button type="button" class="gv-nav gv-next" aria-label="Next image">${CHEV_R}</button><span class="gv-count" aria-live="polite">1 / ${items.length}</span></div><ul class="gv-thumbs">${items.map((it, k) => `<li><button type="button" data-full="${it.full}" data-alt="${esc(it.alt)}"${it.ph ? ' data-ph="1"' : ''} aria-label="Show image ${k + 1}"${k ? '' : ' aria-current="true"'}><img src="${it.thumb}" alt="" width="360" height="270" loading="lazy" decoding="async"></button></li>`).join('')}</ul></div>`;
  };
  const lb = (o, cap) => `<a href="${src(o)}" data-lightbox="${w.slug}" data-caption="${esc(cap)}" data-alt="${esc(cap)}"><img src="${src(o)}" alt="${esc(cap)}" loading="lazy"></a>`;
  const ps = (a) => (a || []).map((t) => `<p>${esc(t)}</p>`).join('');
  const [heroTitle, ...heroRest] = w.title.split(': ');
  const heroSub = heroRest.length ? heroRest.join(': ') : w.sub;
  const lead = ok(w.lead) ? w.lead : null;
  const gal = (w.gallery || []).filter(ok);
  const prose = `<div class="prose"><h2>Overview</h2>${ps(w.text)}${w.bullets ? `<ul class="ticks">${w.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${w.quote ? `<blockquote>${esc(w.quote)}${w.quoteBy ? `<footer>${esc(w.quoteBy)}</footer>` : ''}</blockquote>` : ''}${ps(w.after)}<p class="actions">${w.ctas.map((c, i) => `<a class="btn${i ? ' btn--ghost' : ''}" href="${c.url}" rel="noopener">${esc(c.text)}</a>`).join('')}</p></div>`;
  return layout({
    title: `${w.title} | Robin Nisbet`, description: w.desc, path: w.path, image: ok(w.hero) ? src(w.hero) : undefined,
    body: `${heroAt(ok(w.hero) ? src(w.hero) : '', heroTitle, heroSub, /^[a-z0-9.-]+\.[a-z]{2,}$/.test(w.title) ? 'page-hero--lc' : '')}<section class="wrap split split--gallery">${galleryHtml()}${prose}</section>`,
  });
}
const workIndex = () => layout({
  title: 'Work | Robin Nisbet', description: 'Books, shows, publishing and design by Robin Nisbet.', path: '/work/', noTiles: true,
  body: `${hero(img.heroAbout, 'Work', 'Books, shows, publishing and design')}<section class="wrap"><ul class="tilegrid">${work.map((w) => tileLi({ href: w.path, title: w.nav, sub: w.sub || "Photography book", src: tileSrc(w) })).join('')}</ul></section>`,
});

function homePage(photos) {
  const c = copy.home;
  const pano = photos.filter((p) => p.slider && p.ratio.startsWith('Panoramic'));
  const square = photos.filter((p) => p.slider && p.ratio.startsWith('Square'));
  const allPano = photos.filter((p) => p.ratio.startsWith('Panoramic')).slice(0, 30);
  const allPortrait = photos.filter((p) => p.ratio.startsWith('Portrait')).slice(0, 30);
  return layout({
    title: c.title, description: c.description, path: '/', image: pano[0] && `/img/${pano[0].slug}-2000.webp`,
    body: `<section class="hero-band"><div class="wrap">${slider(pano, 'slider--pano', 'Featured panoramic photographs')}${slider(square, 'slider--square', 'Featured square photographs')}</div></section>
<section class="intro wrap"><h1>Robin Nisbet - ${esc(site.tagline)}</h1><p class="lede">${esc(c.intro)}</p></section>
<section class="panels">
  <div class="panel panel--light"><div>${logoFile ? `<img class="panel-logo" src="/assets/${logoFile}" alt="Robin Nisbet" width="1000" height="100">` : ''}<p>${esc(c.panelA)}</p><a class="btn" href="/about/">Learn more about Robin</a></div></div>
  <div class="panel panel--photo" style="--bg:url('${asset(img.homeEilean)}')" role="img" aria-label="Eilean Donan Castle, Scotland"></div>
  <div class="panel panel--photo" style="--bg:url('${asset(img.homeCamera)}')" role="img" aria-label="Robin Nisbet holding a camera"></div>
  <div class="panel panel--dark"><div><img class="sig" src="${asset(img.signature)}" alt="Robin Nisbet" width="500" height="150"><p>${esc(c.panelB)}</p></div></div>
</section>
<h2 class="band-title wrap">${esc(c.bandTitle)}</h2>
<section class="wrap"><div class="band" style="--hero:url('${asset(img.homeBand)}')" aria-hidden="true"></div></section>
<section class="wrap prose copy-sm"><h2>${esc(c.goodImageTitle)}</h2>${c.goodImage.map((t) => `<p>${esc(t)}</p>`).join('')}<blockquote>${esc(c.quote)}</blockquote></section>
<section class="wrap reel"><h2>Panoramic images <small>3:1</small></h2>${strip(allPano, 'Panoramic images', 'strip--pano')}<a class="btn" href="/images/?ratio=panoramic">View panoramic images</a></section>
<section class="band-grey"><div class="wrap reel"><h2>Portrait images <small>3:4</small></h2>${strip(allPortrait, 'Portrait images')}<a class="btn" href="/images/?ratio=portrait">View portrait images</a></div></section>`,
  });
}

function filterBar(photos) {
  const uniq = (arr) => [...new Set(arr)];
  const groups = [
    ['ratio', 'Format', uniq(photos.map((p) => p.ratio).filter(Boolean)).map((v) => [slugify(v.split(' ')[0]), v.split(' ')[0] + ' ' + v.slice(v.indexOf('(')) ])],
    ['place', 'Place', uniq(photos.flatMap((p) => p.places)).sort().map((v) => [slugify(v), v])],
    ['style', 'Style', uniq(photos.flatMap((p) => p.styles)).sort().map((v) => [slugify(v), v])],
  ];
  return `<p class="filter-title">Filter by category</p><div class="filters" role="group" aria-label="Filter images"><button type="button" class="chip" data-reset aria-pressed="true">All</button>${groups.map(([g, label, opts]) =>
    `<div class="fgroup" data-group="${g}"><span class="flabel">${label}: </span>${opts.map(([v, l]) => `<button type="button" class="chip" data-value="${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>`).join('')}</div>`;
}
function imagesPage(photos) {
  const c = copy.images;
  return layout({
    title: c.title, description: c.description, path: '/images/',
    body: `${hero(img.heroImages, 'The images', c.intro)}<section class="wrap gallery-wrap">${filterBar(photos)}<p class="count" aria-live="polite"><span data-count></span> <button type="button" class="linkbtn" data-clearq hidden>Clear search</button></p>
<div class="masonry" data-masonry>${photos.map((p) => `<a class="tile" href="/images/${p.slug}/" data-search="${esc(searchText(p))}" data-ar="${(p.h / p.w).toFixed(4)}" data-ratio="${slugify(p.ratio.split(' ')[0])}" data-place="${p.places.map(slugify).join(' ')}" data-style="${p.styles.map(slugify).join(' ')}">${imgTag(p, { sizes: '(max-width:560px) 100vw, (max-width:900px) 50vw, (max-width:1400px) 33vw, 25vw' })}<span class="cap">${esc(p.title)}</span></a>`).join('')}</div>
<p class="empty" data-empty hidden>No images match those filters. Choose “All images” to start again.</p></section>`,
  });
}

function photoPage(p, i, photos) {
  const prev = photos[(i - 1 + photos.length) % photos.length], next = photos[(i + 1) % photos.length];
  const subject = encodeURIComponent(`Print enquiry: ${p.title}`);
  const isPano = p.ratio.startsWith('Panoramic');
  const m = p.ratio.match(/^(\w+)\s*\((.+)\)/);
  const category = [m ? `${m[2]} Ratio - ${m[1]}` : p.ratio, ...p.places, ...p.styles].filter(Boolean).join(', ');
  const meta = `<h2 class="label">© Robin Nisbet</h2><h2 class="label">Category</h2><div class="val"><p>${esc(category)}</p></div>${p.tags.length ? `<h2 class="label">Tags</h2><div class="val"><p>${esc(p.tags.join(', '))}</p></div>` : ''}${p.locationLine ? `<h2 class="label">Location</h2><div class="val"><p>${esc(p.locationLine)}</p></div>` : ''}${p.note ? `<h2 class="label">Edition</h2><div class="val"><p>${esc(p.note)}</p></div>` : ''}`;
  const about = `${p.desc ? `<h2 class="label">About this image</h2><div class="val">${paras(p.desc)}</div>` : ''}<hr class="rule"><div class="val val--legal"><p>${esc(copy.photo.legal)}</p></div><p class="actions"><a class="btn" href="/contact/?subject=${subject}">Enquire about this image</a>${p.photoUrl ? `<a class="btn btn--ghost" href="${p.photoUrl}" rel="noopener">Find this location</a>` : ''}</p>`;
  const fig = (sizes) => `<figure><a href="/img/${p.slug}-2000.webp" data-lightbox="photo" data-caption="${esc(p.title)}" data-alt="${esc(p.title)}">${imgTag(p, { sizes, eager: true })}</a></figure>`;
  const layout_ = isPano
    ? `${fig('(max-width:1320px) 100vw, 1320px')}<div class="photo-lower"><div>${about}</div><div>${meta}</div></div>`
    : `<div class="photo-layout">${fig('(max-width:900px) 100vw, 60vw')}<div>${meta}${about}</div></div>`;
  return layout({
    title: `${p.title} | Robin Nisbet`, description: (p.desc.split('\n')[0] || `${p.title}, landscape photography by Robin Nisbet.`).slice(0, 200),
    path: `/images/${p.slug}/`, image: `/img/${p.slug}-2000.webp`,
    body: `<section class="title-band"><div class="wrap"><h1>${esc(p.title)}</h1></div></section>
<article class="photo wrap">${layout_}
<nav class="pager" aria-label="More images"><a class="pg pg-prev" href="/images/${prev.slug}/" rel="prev"><img src="/img/${prev.slug}-900.webp" alt="" width="84" height="60" loading="lazy"><span><small>Previous</small>${esc(prev.title)}</span></a><a class="pg-all" href="/images/" aria-label="All images" title="All images"><svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><g fill="currentColor"><rect x="2" y="2" width="5.5" height="5.5"/><rect x="9.25" y="2" width="5.5" height="5.5"/><rect x="16.5" y="2" width="5.5" height="5.5"/><rect x="2" y="9.25" width="5.5" height="5.5"/><rect x="9.25" y="9.25" width="5.5" height="5.5"/><rect x="16.5" y="9.25" width="5.5" height="5.5"/><rect x="2" y="16.5" width="5.5" height="5.5"/><rect x="9.25" y="16.5" width="5.5" height="5.5"/><rect x="16.5" y="16.5" width="5.5" height="5.5"/></g></svg></a><a class="pg pg-next" href="/images/${next.slug}/" rel="next"><span><small>Next</small>${esc(next.title)}</span><img src="/img/${next.slug}-900.webp" alt="" width="84" height="60" loading="lazy"></a></nav></article>`,
  });
}

function aboutPage(photos) {
  const c = copy.about;
  const land = photos.filter((p) => p.ratio.startsWith('Landscape')).slice(0, 30);
  return layout({
    title: c.title, description: c.description, path: '/about/',
    body: `${hero(img.heroAbout, 'About Robin Nisbet', c.sub)}
<section class="wrap split"><figure class="portrait"><img src="${asset(img.portraitEdinburgh)}" alt="Black and white portrait of Robin Nisbet holding a camera" width="1400" height="1621" loading="lazy"></figure>
<div class="prose copy-sm"><h2>Biography</h2>${c.bio.map((t) => `<p>${esc(t)}</p>`).join('')}<p><a href="${c.bioLink.url}" rel="noopener">${esc(c.bioLink.text)}</a></p></div></section>
<section class="quote-band"><div class="wrap prose copy-sm"><h2>${esc(c.whyTitle)}</h2><blockquote>${esc(c.why)}</blockquote></div></section>
${testimonials(c.testimonials, land[2] || land[0])}
<section class="wrap reel"><h2>Landscape images <small>3:2</small></h2>${strip(land, 'Landscape images')}<a class="btn" href="/images/?ratio=landscape">View landscape images</a></section>
<section class="band-grey"><div class="wrap split split--flip"><div class="prose"><h2>Instagram</h2><p><a href="${site.instagram}" rel="noopener">${esc(site.instagramHandle)}</a></p><p>${esc(c.instagramText)}</p><blockquote>${esc(c.quote2)}</blockquote></div>
<figure class="portrait"><img src="${asset(img.portraitSeacliff)}" alt="Robin Nisbet at Seacliff" width="800" height="800" loading="lazy"></figure></div></section>
<section class="wrap prose centered"><h2>Norfolk Island book</h2><p>${esc(c.bookNote)}</p><a class="btn" href="/norfolk-island-book/">About the book</a></section>`,
  });
}

function bookPage(photos) {
  const c = copy.book;
  const land = photos.filter((p) => p.ratio.startsWith('Landscape') && p.places.includes('Norfolk Island')).slice(0, 30);
  const sq = photos.filter((p) => p.ratio.startsWith('Square') && p.places.includes('Norfolk Island')).slice(0, 4);
  return layout({
    title: c.title, description: c.description, path: '/norfolk-island-book/', image: asset(img.bookCover),
    body: `${hero(img.heroBook, c.heading, c.by)}
<section class="wrap split"><figure class="portrait"><a href="${asset(img.bookCover)}" data-lightbox="book" data-caption="Norfolk Island: South Pacific, cover" data-alt="Cover of Norfolk Island: South Pacific"><img src="${asset(img.bookCover)}" alt="Cover of Norfolk Island: South Pacific" width="800" height="800" loading="lazy"></a></figure>
<div class="prose"><p class="lede">${esc(c.intro)}</p><h2>${esc(c.callout)}</h2><p class="avail">${esc(c.available)}</p><p>${esc(c.spec)}</p><a class="btn" href="/contact/?subject=${encodeURIComponent('Norfolk Island book')}">Contact us to order</a></div></section>
${land.length ? `<section class="wrap reel"><h2>Some of Robin’s imagery <small>3:2</small></h2>${strip(land, 'Norfolk Island landscape images')}<a class="btn" href="/images/?place=norfolk-island">View Norfolk Island images</a></section>` : ''}
<section class="quote-band"><div class="wrap prose">${c.quote.map((t) => `<blockquote>${esc(t)}</blockquote>`).join('')}<p>${esc(c.body)}</p></div></section>
<section class="wrap gallery-pair"><a href="${asset(img.bookPages1)}" data-lightbox="book" data-caption="Sample pages from the book" data-alt="Sample pages from the book"><img src="${asset(img.bookPages1)}" alt="Sample pages from the book" width="1200" height="800" loading="lazy"></a><a href="${asset(img.bookPages2)}" data-lightbox="book" data-caption="Sample pages from the book" data-alt="Sample pages from the book"><img src="${asset(img.bookPages2)}" alt="Sample pages from the book" width="1200" height="800" loading="lazy"></a></section>
${sq.length ? `<section class="wrap reel"><h2>Norfolk Island images <small>1:1</small></h2>${strip(sq, 'Norfolk Island square images')}</section>` : ''}`,
  });
}

function contactPage(photos) {
  const c = copy.contact;
  const pano = photos.filter((p) => p.ratio.startsWith('Panoramic')).slice(0, 30);
  return layout({
    title: c.title, description: c.description, path: '/contact/',
    body: `${hero(img.heroContact, 'Get in touch', c.sub)}
<section class="wrap split"><div class="prose"><figure class="portrait"><img src="${asset(img.instagram)}" alt="Robin Nisbet on Instagram" width="800" height="800" loading="lazy"></figure><p>${esc(c.text)} <a href="${site.instagram}" rel="noopener">${esc(site.instagramHandle)}</a></p></div>
<form class="form" name="contact" method="POST" action="${FORM_ENDPOINT || '/contact/thanks/'}"${FORM_ENDPOINT ? ' data-ajax' : ' data-netlify="true" netlify-honeypot="bot-field"'}>
${FORM_ENDPOINT ? '' : '<input type="hidden" name="form-name" value="contact">'}<p class="hp" aria-hidden="true"><label>Leave this empty <input name="${FORM_ENDPOINT ? '_gotcha' : 'bot-field'}" tabindex="-1" autocomplete="off"></label></p>
<label>Name<input name="name" required autocomplete="name"></label><label>Email<input type="email" name="email" required autocomplete="email"></label>
<label>Subject<input name="subject" data-subject></label><label>Message<textarea name="message" rows="7" required></textarea></label>
<p class="form-note" role="alert" hidden>Sorry, your message could not be sent. Please try again, or email directly.</p><button class="btn btn--solid" type="submit">Send message</button></form></section>
${pano.length ? `<section class="wrap reel"><h2>More panoramic images <small>3:1</small></h2>${strip(pano, 'Panoramic images', 'strip--pano')}<a class="btn" href="/images/?ratio=panoramic">View images</a></section>` : ''}`,
  });
}

const thanksPage = () => layout({ title: 'Message sent | Robin Nisbet', description: 'Thanks for getting in touch.', path: '/contact/thanks/', noTiles: true,
  body: `<section class="wrap prose centered tall"><h1>Thanks, message sent</h1><p>Robin will get back to you as soon as he can.</p><a class="btn" href="/images/">Browse the images</a></section>` });
const notFoundPage = () => layout({ title: 'Page not found | Robin Nisbet', description: 'Page not found.', path: '/404.html', noTiles: true,
  body: `<section class="wrap prose centered tall"><h1>Page not found</h1><p>That page has moved or no longer exists.</p><a class="btn" href="/images/">Browse the images</a></section>` });

// ---------- front-end assets: self-hosted fonts, minified + content-hashed CSS/JS ----------
async function buildFrontend() {
  const { transform } = await import('esbuild');
  const fontDir = path.join(ROOT, 'node_modules/@fontsource');
  const faces = [['poppins', 'Poppins', 300, 'normal'], ['poppins', 'Poppins', 400, 'normal'], ['poppins', 'Poppins', 600, 'normal'], ['poppins', 'Poppins', 700, 'normal'], ['poppins', 'Poppins', 300, 'italic'], ['jost', 'Jost', 400, 'normal'], ['jost', 'Jost', 500, 'normal']];
  await fs.mkdir(path.join(DIST, 'fonts'), { recursive: true });
  let fontCss = '';
  for (const [pkg, fam, wt, st] of faces) {
    const file = `${pkg}-latin-${wt}-${st}.woff2`;
    try { await fs.copyFile(path.join(fontDir, pkg, 'files', file), path.join(DIST, 'fonts', file)); }
    catch { console.warn(`  ! font ${file} not found (run npm install)`); continue; }
    fontCss += `@font-face{font-family:'${fam}';font-style:${st};font-weight:${wt};font-display:swap;src:url(/fonts/${file}) format('woff2')}`;
  }
  FONT_PRELOAD = ['poppins-latin-300-normal.woff2', 'jost-latin-500-normal.woff2'].map((f) => `/fonts/${f}`);
  const hash = (t) => crypto.createHash('sha1').update(t).digest('hex').slice(0, 8);
  const css = (await transform(fontCss + (await fs.readFile(path.join(ROOT, 'src/css/style.css'), 'utf8')), { loader: 'css', minify: true })).code;
  const js = (await transform(await fs.readFile(path.join(ROOT, 'src/js/main.js'), 'utf8'), { loader: 'js', minify: true })).code;
  CSS_URL = `/css/style.${hash(css)}.css`; JS_URL = `/js/main.${hash(js)}.js`;
  await fs.mkdir(path.join(DIST, 'css'), { recursive: true }); await fs.mkdir(path.join(DIST, 'js'), { recursive: true });
  await fs.writeFile(path.join(DIST, CSS_URL), css); await fs.writeFile(path.join(DIST, JS_URL), js);
  console.log(`  CSS ${(css.length / 1024).toFixed(1)}KB, JS ${(js.length / 1024).toFixed(1)}KB (minified).`);
}

// ---------- run ----------
async function copyDir(from, to) { try { await fs.cp(from, to, { recursive: true }); } catch (e) { if (e.code !== 'ENOENT') throw e; } }

console.log(SAMPLE ? 'Building with sample data (placeholder images)…' : 'Building from Airtable…');
await fs.rm(DIST, { recursive: true, force: true });
const all = await loadPhotos();
console.log(`  ${all.length} photos in Airtable; processing images…`);
const ok = await pool(all, 6, async (p) => { try { return await processPhoto(p); } catch (e) { console.warn(`  ! ${e.message}`); return false; } });
const photos = all.filter((_, i) => ok[i]);
console.log(`  ${photos.length} images ready.`);
if (!photos.length) throw new Error('No images could be processed.');

await copyDir(path.join(ROOT, 'public'), DIST);
await buildFrontend();
const wanted = Object.values(img);
haveAssets = new Set(await fs.readdir(path.join(DIST, 'assets')).catch(() => []));
workFiles = new Set(await fs.readdir(path.join(DIST, 'assets', 'work')).catch(() => []));
const wantedWork = [...new Set(work.flatMap((w) => [w.hero, w.lead, ...(w.gallery || [])]).filter(Boolean).map((o) => o.f))];
const missingWork = wantedWork.filter((f) => !workFiles.has(f));
if (missingWork.length) console.warn(`  ! ${missingWork.length} Work-page images missing from public/assets/work - run "npm run fetch-assets" (see README).`);
logoFile = ['logo.svg', 'logo.png', 'logo.webp'].find((f) => haveAssets.has(f)) || null;
logoLight = ['logo-light.svg', 'logo-light.png', 'logo-light.webp'].find((f) => haveAssets.has(f)) || null;
if (!logoFile) console.warn('  ! No logo found: add public/assets/logo.png (or .svg) to use the logo in the header and footer.');
for (const f of [logoFile, logoLight].filter(Boolean)) { try { const m = await sharp(path.join(DIST, 'assets', f)).metadata(); logoDims[f] = { w: m.width, h: m.height }; } catch {} }
const heroSrcs = [img.heroImages, img.heroAbout, img.heroBook, img.heroContact].filter((f) => haveAssets.has(f)).map((f) => ['/assets/' + f, path.join(DIST, 'assets', f)]);
for (const w of work) if (w.hero && workFiles.has(w.hero.f)) heroSrcs.push([`/assets/work/${w.hero.f}`, path.join(DIST, 'assets', 'work', w.hero.f)]);
for (const [url, file] of heroSrcs) {
  if (heroMap.has(url)) continue;
  const name = `/img/hero-${slugify(path.basename(file, path.extname(file))).slice(0, 60)}.webp`;
  await fs.mkdir(path.join(DIST, 'img'), { recursive: true });
  try { await sharp(file).resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(DIST, name)); heroMap.set(url, name); } catch (e) { console.warn(`  ! hero ${url}: ${e.message}`); }
}
await fs.mkdir(path.join(DIST, 'img'), { recursive: true });
await fs.writeFile(path.join(DIST, 'img/placeholder.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#d6d2cb"/><path d="M1.2 2.1l.6-.7.5.5.5-.8.9 1H1.2z" fill="#c4c0b8"/><circle cx="1.3" cy="1" r=".2" fill="#c4c0b8"/></svg>');
for (const t of tileList()) {
  if (!t.src || tileMap.has(t.src)) continue;
  const name = `/img/tile-${slugify(path.basename(t.src, path.extname(t.src))).slice(0, 60)}.webp`;
  try { await sharp(path.join(DIST, t.src)).resize({ width: 700, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(DIST, name)); tileMap.set(t.src, name); } catch (e) { console.warn(`  ! tile ${t.src}: ${e.message}`); }
}
for (const w of work) for (const o of [w.lead, ...(w.gallery || [])]) {
  if (!o || !workFiles.has(o.f)) continue;
  const u = `/assets/work/${o.f}`; if (thumbMap.has(u)) continue;
  const name = `/img/wt-${slugify(path.basename(o.f, path.extname(o.f))).slice(0, 60)}.webp`;
  try { await sharp(path.join(DIST, u)).resize({ width: 360, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(DIST, name)); thumbMap.set(u, name); } catch (e) { console.warn(`  ! thumb ${u}: ${e.message}`); }
}
const missing = wanted.filter((f) => !haveAssets.has(f));
if (missing.length) console.warn(`  ! ${missing.length} page images missing from public/assets - run "npm run fetch-assets" (see README).`);

await write('index.html', homePage(photos));
await write('images/index.html', imagesPage(photos));
for (const [i, p] of photos.entries()) await write(`images/${p.slug}/index.html`, photoPage(p, i, photos));
await write('about/index.html', aboutPage(photos));
await write('norfolk-island-book/index.html', bookPage(photos));
await write('contact/index.html', contactPage(photos));
for (const w of work.filter((x) => !x.custom)) await write(`work/${w.slug}/index.html`, workPage(w));
await write('work/index.html', workIndex());
await write('contact/thanks/index.html', thanksPage());
await write('404.html', notFoundPage());
const urls = [...new Set(pageUrls)].filter((u) => u !== '/404.html' && u !== '/contact/thanks/');
await write('search-index.json', JSON.stringify(photos.map((p) => ({ t: p.title, s: p.slug, k: searchText(p), r: p.ratio.split(' ')[0] }))));
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`);
await write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Done. ${urls.length} pages written to dist/.`);
