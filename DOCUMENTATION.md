# Lumiere Mining Limited — Website Documentation

_Your Trusted Partner in Mining Industry_

This document is the complete guide to the Lumiere Mining corporate website. It
covers **why** the site is built the way it is, **how** the project is
organised, **how a non-technical person can update content**, and **how to
build, preview and deploy** it.

---

## Table of Contents

1. [Design Decisions](#1-design-decisions)
2. [Project Architecture](#2-project-architecture)
3. [Content Management & Updates](#3-content-management--updates) ← _start here to edit copy_
4. [Handoff & Deployment Guide](#4-handoff--deployment-guide)

---

## 1. Design Decisions

The design brief was to feel **robust, industrial, trustworthy and premium**,
using the layout language of the printed Company Profile and taking structural
cues from the [First Quantum Minerals](https://www.first-quantum.com/) website.

### 1.1 Colour scheme

Every colour is lifted directly from the printed Company Profile so the website
and the physical brochure feel like one brand. They are defined once as design
tokens in [`tailwind.config.ts`](tailwind.config.ts).

| Token | Hex | Role | Where it comes from |
|-------|-----|------|---------------------|
| **Petrol** (`petrol`) | `#0F4C5C` | Primary brand colour — hero, banners, buttons, icons | The deep teal banners on the profile cover and "Mining Innovations and Solutions" strip |
| **Charcoal** (`charcoal`) | `#20262E` | Header, footer, dark sections | The near-black industrial panels throughout the profile |
| **Gold** (`gold`) | `#F2C200` | High-visibility accent — calls to action, rules, highlights | The bright yellow used on the "Key Personnel" and "Contact Details" pages |
| **Steel** (`steel`) | `#2F6EA5` | Secondary accent — eyebrows, sub-labels | The blue "ABOUT US" / "WHY CHOOSE US" headings |
| White / slate greys | — | Backgrounds, body copy | Neutral base for readability |

**Rationale:** deep petrol + charcoal reads as serious, engineered and safe
(the palette family used across the mining majors, including First Quantum's
navy). Gold is reserved strictly for actions and highlights so it keeps its
"look here" power and nods to both hi-vis safety wear and mineral value.

### 1.2 Layout hierarchy

- **Sticky dark header** with the brand mark, primary navigation and a
  persistent "Request a Quote" button — mirrors the corporate, always-available
  navigation of First Quantum.
- **Full-bleed hero** with a single dominant headline (the tagline), a concise
  capability statement, and two clear actions. Diagonal skewed slabs echo the
  angular banners of the printed profile.
- **Credibility band** immediately under the hero (50,000+ products, 8
  divisions, incorporated 2018) — establishes trust before the visitor scrolls.
- **Scannable sections** thereafter, each introduced by the same two-line
  `SectionHeading` (light eyebrow + bold uppercase title + gold rule) used
  verbatim from the profile's section styling.
- **Repeated call-to-action band** and a consistent footer close every page.

### 1.3 Typography

- **Display / headings:** _Oswald_ — a condensed, industrial sans that matches
  the bold, uppercase, tightly-set headings in the printed profile.
- **Body:** _Inter_ — a highly legible, neutral workhorse for long copy.

Both are loaded through `next/font` (self-hosted at build time — no external
requests, better privacy and performance).

### 1.4 Imagery & motion (the "living" feel)

The site is deliberately **image-led** rather than text-led. All photography is
the company's **own authentic imagery, extracted from the printed Company
Profile** (welding, concrete pours, solar installs, pumps, valves, PPE, the
mine pit) and optimised for the web — genuinely more credible than generic
stock, and copyright-clean for the company to use.

Motion is used purposefully, never gratuitously, and always degrades to a
static page when a visitor has **"reduce motion"** enabled in their OS:

| Technique | Where | Component |
|-----------|-------|-----------|
| Cinematic full-screen hero with slow **Ken-Burns** zoom | Home hero, page heroes | `Hero`, `PageHero` |
| **Scroll-reveal** (fade/slide in on enter) | Every major block | `Reveal` |
| **Count-up** animated statistics | Key-figures band | `Counter` |
| Alternating **image + text bands** that reveal from opposite sides | Home, About | `FeatureBand` |
| Full-bleed **parallax** image bands | Quality policy, quotes | `ParallaxBand` |
| Auto-scrolling **marquee** of capabilities | Home | `Marquee` |
| **Scroll-progress** bar pinned to the top | All pages | `ScrollProgress` |
| Hover **zoom** on image cards | Division tiles, focus areas | `DivisionTiles`, Home |

Motion is driven by **Motion** (`motion/react`, the library formerly known as
Framer Motion): scroll progress, parallax, and reveals all run off motion
values rather than scroll listeners, so they never re-render the page on scroll.

**The hero film.** The home hero plays a muted 17-second loop: haul road,
welding, loading, concrete, site worker. Phones get a smaller file. It has a
pause button, and visitors with "reduce motion" enabled see the still image. See
section 3.6b to swap it.

**Division clips.** Each division tile plays a short silent clip on hover, or
when it is mid-screen on a phone (`LoopClip`). Nothing downloads until then.

**3D models** (three.js, in `src/components/three/`). Each loads only when its
section is close, stops drawing when off screen, and has a text or map fallback.

| Model | Where | Files |
|---|---|---|
| Dressing room: a man or woman who puts on the PPE you pick | Home, `/#miner` | `DressingRoom`, `crew.ts`, `pose.ts`, `tools.ts`, `public/models/equipment/`, `public/models/crew/`, `public/images/gear/` |
| Six machines shown working, three of which open up | Products, `/products#equipment` | `EquipmentRoom`, `machines.ts`, `working.ts`, `pump.ts` (slurry pump), `public/models/equipment/`, `public/images/gear/` |
| Live 3D map of the Copperbelt, with the province border, that flies in to Kitwe | Contact | `src/components/map/`, `public/map/` |

`viewer.ts` is the shared camera, lighting and drag control. The dressing room
has one small file per person and per item, fetched only when needed. They are
light copies of the full models in `3d-models/`, made with the scripts in
`3d-models/scripts/` (both sit beside this project, not inside it). Both people
have a skeleton (joints, elbows, knees and fingers), and the clothing follows it.
`tools.ts` says where each tool or piece of equipment goes and how the hands grip it, and
`pose.ts` works out the arms and fingers. The words for the tools are under
`miner.tools` in `content/models.json`. The words are in
`content/models.json`.

In the equipment section the slurry pump is built in code; the other five use the
dressing room's own files. `machines.ts` holds each machine's camera views, label
positions and how its parts move apart, and `working.ts` shows it running (water,
air, breaking rock, rolling, printing). Visitors can pause it, and it starts paused for
anyone whose device asks for reduced motion. A link to `/products#equipment-tyres` (or any
other machine's id) opens the section on that machine. They are simplified
illustrations, not specific models. The credit line under the map (Copernicus Sentinel,
AWS Terrain Tiles, OpenStreetMap, OpenFreeMap, OpenMapTiles, Zambia Data Hub and
geoBoundaries) must stay.

The satellite pictures and the border are our own files in `public/map/`. Roads, names and
buildings come live from OpenFreeMap, and heights from AWS; both are free and need no key.
If either is down, the satellite map, border and office marker still show. The office
position is `OFFICE` in `src/components/map/copperbelt.ts`.

**Stock media.** The film, clips and matching stills are from Pexels (free for
commercial use, no credit required). They are illustrations: do not caption them
as Lumiere's own staff, sites or completed jobs.

### 1.5b Design principles applied

The build follows a professional anti-slop design playbook. Notable choices:

- **Typography:** `Oswald` (condensed industrial display, matching the printed
  profile) paired with `Manrope` (a premium grotesque for body copy).
- **Icons:** the `@phosphor-icons/react` family, one consistent line family.
- **One accent, locked:** gold is the single accent colour, used identically on
  every page. One corner-radius system, one theme.
- **Premium detailing:** island-style buttons with nested arrows, a glass
  navigation bar, "double-bezel" framed imagery, and a weighted easing curve
  (`ease-premium`) on interactions.
- **Responsive:** mobile-first layouts verified at phone (375px), tablet, and
  desktop widths, with the hero using `min-h-[100dvh]` for a stable mobile
  viewport and a global guard against horizontal scroll.

### 1.5 Component choices

Reusable, single-purpose components keep every page visually consistent and
make future edits safe (change once, update everywhere):

| Component | Purpose |
|-----------|---------|
| `Header` / `Footer` | Global navigation and contact block |
| `Hero` / `PageHero` | Home hero and lighter interior-page headers |
| `SectionHeading` | The signature eyebrow + title + rule pattern |
| `Stats` | Key-figures credibility band |
| `products/ProductsExplorer` | Products page body: holds which division's panel is open |
| `products/DivisionTiles` | Photo tiles for the 8 divisions |
| `products/DivisionPanel` | Pop-up panel with a division's photos, description and items |
| `products/CatalogueSearch` | Search box and icon groups covering every item |
| `CategoryIcon` | Consistent line icon per division |
| `TeamCard` | Leadership profile card |
| `ContactForm` | Lead-capture form (see §3.4) |
| `CTA` | Reusable call-to-action band |
| `Logo` / `LogoMark` | Vector rebuild of the stepped-mountain symbol |

### 1.6 Accessibility & performance

- Semantic HTML, labelled form fields, `aria` states on the menu and filters,
  and a brand-tinted keyboard focus ring.
- Colour pairings meet WCAG AA contrast (petrol/white, charcoal/white,
  gold/charcoal).
- Ships as a fully static site — fast to load and cheap to host anywhere.

---

## 2. Project Architecture

### 2.1 Technical stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 14** (App Router) | Modern, widely-supported React framework; compatible with the B12 Website Generator workflow and most hosts |
| Language | **TypeScript** | Type-safety catches content/shape mistakes before they ship |
| Styling | **Tailwind CSS** | Design tokens in one config; no sprawling CSS files to maintain |
| Fonts | **next/font** (Oswald + Manrope) | Self-hosted, no external calls |
| Animation | **Motion** (`motion/react`) | Scroll progress, parallax, reveals off motion values (no scroll listeners) |
| Icons | **@phosphor-icons/react** | One consistent line-icon family |
| Output | **Static export** (`output: 'export'`) | Produces a plain `out/` folder that runs on any static host, no server required |

### 2.2 Directory structure

```
LUMIERE MINING/
├── content/                 ← ALL editable website copy lives here (see §3)
│   ├── site.json            ← name, tagline, contact, banking, nav, form
│   ├── about.json           ← history, mission, vision, objectives, values
│   ├── products.json        ← the 8 divisions + supplies/trading catalogue
│   └── team.json            ← leadership profiles
│
├── public/
│   └── favicon.svg          ← browser-tab icon (brand mark)
│
├── src/
│   ├── app/                 ← one folder = one page (App Router)
│   │   ├── layout.tsx       ← global shell: fonts, header, footer, metadata
│   │   ├── globals.css      ← base styles + helpers
│   │   ├── page.tsx         ← Home
│   │   ├── about/page.tsx   ← About Us
│   │   ├── products/page.tsx← Products & Services
│   │   ├── team/page.tsx    ← Leadership
│   │   ├── contact/page.tsx ← Contact
│   │   └── not-found.tsx    ← 404 page
│   │
│   ├── components/          ← reusable UI building blocks (see §1.4)
│   └── lib/
│       ├── content.ts       ← the single place that loads the JSON content
│       └── types.ts         ← TypeScript shapes for the content
│
├── tailwind.config.ts       ← design tokens (colours, fonts, shadows)
├── next.config.mjs          ← build/export configuration
├── package.json             ← dependencies and scripts
├── DOCUMENTATION.md         ← this file
└── README.md                ← quick-start
```

### 2.3 The key architectural idea: content is decoupled from code

**Copy never lives inside the React components.** All words, contact details,
product lists and team bios live in plain **JSON files under `/content`**. The
components read that data through a single loader, `src/lib/content.ts`.

```
content/*.json  →  src/lib/content.ts  →  components & pages
   (edit here)        (typed loader)         (presentation only)
```

This means a non-technical editor can safely change almost anything on the site
by editing readable text files, without touching a single line of React. It
also means that if the site is ever migrated to a CMS, only `content.ts` needs
to change.

---

## 3. Content Management & Updates

> **You only ever need the `content/` folder for day-to-day edits.**
> Each file is plain text in JSON format. The golden rules of JSON:
> - Text goes inside `"double quotes"`.
> - Items in a list are separated by commas — every item **except the last one**
>   in a list ends with a comma.
> - If you want a double-quote _inside_ your text, the site already handles
>   apostrophes fine; avoid raw `"` characters inside a value.
>
> **Tip:** paste your edited file into <https://jsonlint.com> to confirm it is
> still valid before publishing. A missing comma is the #1 cause of a broken
> build.

### 3.1 Edit the tagline, hero text, phone, email, address or banking

Open **`content/site.json`**.

- **Phone numbers** → the `"phones"` list. Add or remove a `"+260 …"` line.
- **Email** → the `"email"` value.
- **Address** → the `"address"` block (`plot`, `area`, `city`, `country`).
- **Banking details** → the `"banking"` block.
- **Headline capability sentence** → `"heroStatement"`.
- **The four stat tiles** under the hero → the `"stats"` list.

Example — changing the email:

```json
"email": "sales@lumieremining.com",
```

### 3.2 Edit the About page (mission, vision, objectives, values)

Open **`content/about.json`**.

- `"mission"`, `"vision"`, `"qualityPolicy"` → single paragraphs.
- `"objectives"` → a list; add a new objective by adding a new `"…"` line
  (remember the comma).
- `"values"` → the four highlight cards; each has a `"title"` and
  `"description"`.

### 3.3 Add, remove or edit a Product / Service

Open **`content/products.json`**.

**To edit the items in an existing division**, find its block under
`"categories"` and edit the `"items"` list:

```json
{
  "id": "electrical",
  "name": "Electrical Services",
  "icon": "electrical",
  "tagline": "Quality and ready to work on any project",
  "description": "…",
  "items": [
    "Electrical spares",
    "Solar systems installation",
    "Your new item here"      ← add a line like this
  ]
}
```

**To add a whole new division**, copy an existing `{ … }` block, paste it into
the `"categories"` list, and change the fields:

- `"id"` — a unique, lowercase, hyphenated slug (e.g. `"welding-gases"`). This
  also becomes the `/products#welding-gases` link that opens its panel.
- `"icon"` — one of: `construction`, `electrical`, `fabrication`, `ppe`,
  `pumping`, `lifting`, `office`, `hardware`. (To add a brand-new icon shape a
  developer edits `src/components/CategoryIcon.tsx`.)
- `"image"` — the main photo. `"detailImage"` (optional) adds a second photo
  inside the panel.
- `"name"`, `"tagline"`, `"description"`, `"items"` — the copy.

The new division automatically appears on the Home page grid, as a tile on the
Products page, and in the search results. **No code changes required.**

**The searchable catalogue** is the `"catalogue"` block lower in the same file:

- `"groups"` — the icon groups. Add an item to a group's `"items"` list, or copy
  a group to make a new one. Icons available: `plugs`, `gauge`, `pipe`, `flame`,
  `hammer`, `shield`, `gear`, `flask`, plus the division icons above.
- `"suggestions"` — the example searches shown under the search box.
- `"searchAliases"` — other words people type, e.g. `"tire": "tyre"` makes a
  search for "tire" find "Tyres". Use lowercase and the singular form.

The search box covers the items in both the divisions and the groups.

### 3.4 Add or edit a Leadership profile

Open **`content/team.json`**. Each person is one `{ … }` block with `"name"`,
`"qualification"`, `"role"`, `"highlight"` (the big figure), `"background"` (the
short list beside it) and `"bio"` (shown under "Full profile"). Copy a block to
add a new person.

To use a portrait instead of initials, save it as, for example,
`public/images/team/grant-munatsi.jpg` (portrait shape, about 800px tall) and add
`"photo": "/images/team/grant-munatsi.jpg"` to that person's block.

### 3.5 Swapping or adding photos

All images live in **`public/images/`** as `.jpg` files. Each product division
points at one via the `"image"` field in `content/products.json`, e.g.:

```json
"image": "/images/div-fabrication.jpg",
```

- **To replace a photo** with your own: drop a new file into `public/images/`
  and either give it the same name as the one you're replacing, or point the
  `"image"` field at your new filename. For best results use a **landscape
  (wide) JPG around 1600px wide** and keep it under ~400 KB.
- **The page/hero background images** are referenced directly in the page files
  under `src/app/…` (look for `image="/images/…"`). A developer can change these
  in seconds.
- Keep photos **copyright-clean** — use the company's own photography or
  properly-licensed images.

### 3.6b Swapping the hero film and division clips

| File | Size used now |
|---|---|
| `public/videos/hero-film.mp4` | 1600 x 900, about 5 MB |
| `public/videos/hero-film-small.mp4` (phones) | 854 x 480, about 1.6 MB |
| `public/images/hero-film-poster.jpg` | The film's first frame |
| `public/videos/divisions/<id>.mp4` | 854 x 480, 5 to 7 seconds, under 1 MB |
| `public/images/divisions/<id>.jpg` | The clip's first frame, 1400px wide |

Replace a file with one of the same name. Use H.264 MP4 with no sound, and always
update the still with the clip's first frame so the change is seamless. The
division files are named in `content/products.json` (`"image"` and `"video"`).

### 3.6 Where do contact-form submissions go?

Because the site is static (no server), the enquiry form works in one of two
ways — see §4.4 to switch between them:

1. **Default (no setup):** submitting opens the visitor's own email app with the
   message pre-filled to `lumieremining@gmail.com`. The page tells
   them it is not sent until they press Send, and offers a copy button and the
   phone number in case no email app opens.
2. **Recommended (2-minute setup):** paste a free form-endpoint URL into
   `site.json` → `"form"` → `"endpoint"` and submissions are delivered straight
   to your inbox with no email-app step.

### 3.6c The enquiry list

Visitors can add a whole outfit from the dressing room, machines from the 3D equipment section, and items from any division panel or the
"Find an Item" catalogue. The list
is kept in their own browser (`src/lib/enquiry.ts`), follows them round the site
in a small bar, and is added to the message on the Contact page.

### 3.7 Publishing an edit

After saving a JSON file, the site must be **rebuilt** for the change to appear
on the live site (see §4). If the site is connected to a host like Vercel or
Netlify with Git, simply committing the change triggers an automatic rebuild.

---

## 4. Handoff & Deployment Guide

### 4.1 Prerequisites

- **Node.js 18.18 or newer** (this project was built and tested on Node 24).
  Download from <https://nodejs.org>.

### 4.2 Install (one time)

From inside the `LUMIERE MINING` folder:

```bash
npm install
```

### 4.3 Preview locally while editing

```bash
npm run dev
```

Then open <http://localhost:3000>. The site reloads automatically as you edit
content or code. Press `Ctrl+C` in the terminal to stop.

### 4.4 Connect the contact form to your inbox (recommended)

1. Create a free account at <https://formspree.io> (or a similar service).
2. Create a new form; it gives you a URL like `https://formspree.io/f/abcdwxyz`.
3. Open `content/site.json`, find the `"form"` block, and paste the URL:

   ```json
   "form": {
     "endpoint": "https://formspree.io/f/abcdwxyz"
   }
   ```

4. Rebuild/redeploy. Enquiries now arrive in your email automatically.
   (Leave `"endpoint"` empty to keep the email-app fallback described in §3.5.)

### 4.5 Build for production

```bash
npm run build
```

This produces a self-contained **`out/`** folder containing the entire static
website (HTML, CSS, JS, assets). That folder is everything you need to go live.

### 4.6 Deploy

Any of these work — pick one:

- **Vercel (easiest, made by the Next.js team):** push the project to GitHub,
  import it at <https://vercel.com>. It auto-detects Next.js, builds on every
  commit, and gives you a URL + free HTTPS. _(Optional: because we use static
  export, you can also just drag-and-drop the `out/` folder.)_
- **Netlify:** connect the repo (build command `npm run build`, publish
  directory `out`), or drag-and-drop the `out/` folder at
  <https://app.netlify.com/drop>.
- **Any static/web host (cPanel, S3, Nginx, etc.):** upload the **contents of
  `out/`** to your web root. No Node.js needed on the server.

### 4.7 Custom domain

After deploying, add your domain (e.g. `lumieremining.com`) in your host's
dashboard and point the domain's DNS to the host as it instructs. HTTPS is
issued automatically by Vercel/Netlify.

### 4.8 A note on security advisories

`npm install` may report advisories in **development-only** tooling
(the linter and the Next.js image optimiser). This site does **not** use the
image optimiser (it exports static images) and the linter never ships to
visitors, so these do not affect the deployed site. To stay current a developer
can periodically run `npm update` within the Next.js 14 line, or plan a future
upgrade to a newer major version.

---

### Quick reference

| I want to change… | Edit this file |
|---|---|
| Tagline, phone, email, address, banking, stats | `content/site.json` |
| Mission, vision, objectives, values, quality policy | `content/about.json` |
| Products, services, divisions, catalogue lists | `content/products.json` |
| Leadership profiles | `content/team.json` |
| Brand colours / fonts | `tailwind.config.ts` |
| A whole page's layout | `src/app/<page>/page.tsx` |

_Built for handover: content is decoupled, components are reusable, and the
whole site ships as static files that run anywhere._
