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
| Hover **zoom** on image cards | Product grid, focus areas | `ProductGrid`, Home |

Motion is driven by **Motion** (`motion/react`, the library formerly known as
Framer Motion): scroll progress, parallax, and reveals all run off motion
values rather than scroll listeners, so they never re-render the page on scroll.

**The hero video.** The home hero plays a muted, looping aerial drone shot of a
working open-pit mine (`public/videos/hero-mine.mp4`, about 2.4 MB, sourced
under the free Mixkit license). It autoplays on capable devices and falls back
to a poster image (`public/images/hero-poster.jpg`) on slow connections or when
a visitor has "reduce motion" enabled. See section 3.6b to swap it.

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
| `ProductGrid` | **Interactive, filterable** catalogue of the 8 divisions |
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
  also becomes its filter button and its `/products#welding-gases` link.
- `"icon"` — one of: `construction`, `electrical`, `fabrication`, `ppe`,
  `pumping`, `lifting`, `office`, `hardware`. (To add a brand-new icon shape a
  developer edits `src/components/CategoryIcon.tsx`.)
- `"name"`, `"tagline"`, `"description"`, `"items"` — the copy.

The new division automatically appears on the Home page grid, as a filter
button, and as a card on the Products page. **No code changes required.**

The three long catalogue columns (Supplies/Trading, Fabrication Services,
Instrumentation) are the `"supplies"` block lower in the same file — edit their
`"items"` lists the same way.

### 3.4 Add or edit a Leadership profile

Open **`content/team.json`**. Each person is one `{ … }` block with `"name"`,
`"qualification"`, `"role"` and `"bio"`. Copy a block to add a new person.
(Profiles currently show the person's initials in a monogram tile; if head-shot
photos become available, a developer can swap the tile for an image.)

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

### 3.6b Swapping the hero video

The home-page hero video lives at `public/videos/hero-mine.mp4` with a still
fallback at `public/images/hero-poster.jpg`. To replace it:

1. Prepare a short (10-15s), muted, landscape clip. Keep it small for fast
   loading: **720p (1280px wide), H.264 MP4, roughly 2-4 MB.** Free, licensable
   footage is available from Mixkit, Coverr, or Pexels.
2. Save it as `public/videos/hero-mine.mp4` (same name, or update the `<source>`
   path in `src/components/Hero.tsx`).
3. Export one representative frame as `public/images/hero-poster.jpg` so there is
   a crisp fallback image.

The video autoplays muted and loops. Visitors with "reduce motion" enabled see
the poster image instead, so always keep the poster up to date.

### 3.6 Where do contact-form submissions go?

Because the site is static (no server), the enquiry form works in one of two
ways — see §4.4 to switch between them:

1. **Default (no setup):** submitting opens the visitor's own email app with the
   message pre-filled to `lumieremining@gmail.com`. Nothing is lost, but the
   visitor has to press "send" in their mail app.
2. **Recommended (2-minute setup):** paste a free form-endpoint URL into
   `site.json` → `"form"` → `"endpoint"` and submissions are delivered straight
   to your inbox with no email-app step.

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
