# Lumiere Mining Limited — Corporate Website

Marketing website for **Lumiere Mining Limited** — _Your Trusted Partner in
Mining Industry_. A proudly female-owned Zambian supplier to the mining,
engineering and construction sectors.

Built with **Next.js 14 + TypeScript + Tailwind CSS**, with all site copy
**decoupled into editable JSON** under [`content/`](content/) for simple,
non-technical maintenance.

## Quick start

```bash
npm install      # one-time
npm run dev      # preview at http://localhost:3000
npm run build    # production build → static site in ./out
```

## Pages

- **Home** — hero, key stats, core focus areas, why-choose-us
- **About Us** — history, mission, vision, objectives, values, quality policy
- **Products & Services** — filterable grid of 8 divisions + full catalogue
- **Leadership** — key personnel profiles
- **Contact** — details, banking, lead-capture form, map

## Editing content

Change words, products, team or contact details by editing the JSON files in
[`content/`](content/) — no code required. See **[DOCUMENTATION.md](DOCUMENTATION.md)**
for the full design rationale, architecture, content-editing guide and
deployment instructions.

| To change… | Edit |
|---|---|
| Tagline, contact, banking, stats | `content/site.json` |
| Mission, vision, objectives | `content/about.json` |
| Products & services | `content/products.json` |
| Leadership profiles | `content/team.json` |
| Brand colours & fonts | `tailwind.config.ts` |
