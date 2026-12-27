# Harsh Shah – Portfolio Website 🚀

Personal portfolio website showcasing my work as an **Agentic AI Engineer**.
The site highlights my projects, technical expertise, and experience building **scalable, real-time, and production-ready systems**.

---

##  Live Demo
🔗 https://harshshah.onrender.com

---

##  Tech Stack

### **Frontend**
- React 18
- Vite (fast build & HMR)
- JavaScript (ES6+)
- Tailwind CSS (design tokens & responsive design)
- React Router (client-side routing)
- three.js (home page journey, loaded after first paint)
- EmailJS (contact form delivery)

### **Tooling & Quality**
- ESLint (code quality & consistency)
- Vite HMR for rapid development
- Optimized production builds with route-level code splitting

---

##  Features
- 3D home page drawn with 128 threads of light: an endless loop of the whole job, which then re-forms through Explore, Design, Develop, Test and Deploy, with one interaction per stage
- Fast load times with Vite bundling and per-route chunks
- Project showcase with real-world focus
- Working contact form with validation and a mailto fallback
- Markdown blog: drop a `.md` file in `content/blog/` to publish (see [BLOG_GUIDE.md](BLOG_GUIDE.md))
- Optimized for desktop and mobile devices

---

## 📂 Project Structure

```
├── content/
│   └── blog/                # one Markdown file per article
├── public/
│   ├── blog/images/         # article covers and inline images
│   ├── img/                 # earlier home hero artwork (no longer used)
│   ├── favicon.svg, apple-touch-icon.png
│   ├── og-image.jpg         # 1200×630 link-preview card
│   └── _redirects
├── tools/
│   └── blog/                # Vite plugin: Markdown -> HTML, prerender, sitemap, RSS
├── src/
│   ├── assets/
│   ├── journey/             # home page: stage copy, thread layouts, three.js scene, scroll glide
│   ├── blog/                # post helpers, per-page <head> metadata
│   ├── Components/
│   │   ├── Blog/            # cards, TOC, reading progress, share, author bio
│   │   ├── common/          # ScrollToTop, PageLoader, NotFound
│   │   └── ProjectGallary/  # gallery, drawn artwork, dialog, project data
│   ├── Pages/
│   ├── lib/                 # contactService (EmailJS), profile links
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css            # Tailwind layers + design primitives
├── index.html
├── tailwind.config.js       # design tokens: colour, type, elevation
├── vite.config.js
└── package.json
```

---

##  Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
```bash
git clone https://github.com/harshshah-2023/harsh-shah-portfolio.git
cd harsh-shah-portfolio
npm install
```

### Development
```bash
npm run dev
```
Runs the app locally on port 3000 with Hot Module Replacement (HMR).

### Production Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

### Lint
```bash
npm run lint
```
Must pass clean — the script runs with `--max-warnings 0`.

---

## ✉️ Contact Form

The contact form posts through [EmailJS](https://dashboard.emailjs.com) from the
browser — there is no backend. Credentials live in `src/lib/contactService.js`
and are read from Vite env vars, falling back to the committed values:

| Variable | Purpose |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key |

Copy `.env.example` to `.env.local` to override them. These are publishable
browser credentials, not secrets.

**If messages stop arriving**, check the template in the EmailJS dashboard:

1. Its **To Email** field must be set (a literal address, or `{{to_email}}`).
2. Its body may reference `{{name}}`, `{{email}}`, `{{reply_to}}`,
   `{{subject}}` and `{{message}}` — the app sends each of those plus the
   common aliases (`from_name`, `from_email`, `user_name`, `user_email`,
   `title`), so any of the usual template authorings will resolve.
3. Your domain must be allowed under **Account → Security** if
   "Use allowlist" is enabled.

Failures surface the real EmailJS error in the UI and offer a pre-filled
`mailto:` fallback, so a misconfiguration is visible instead of silent.

---

## 🌐 Routing on Static Hosts

This is a client-side routed SPA, so the host must rewrite unknown paths to
`index.html` or deep links like `/resume` return 404. On Render (the live
host) that is a **Rewrite** rule `/*` → `/index.html` under the static site's
*Redirects/Rewrites* settings; `public/_redirects` is the Netlify equivalent.

Response headers (security headers and per-path `Cache-Control`) are also set
in the Render dashboard. Print the exact values with
`node tools/security-headers.js`: hashed `/assets/*` and versioned `/img/*`
are cached for a year as `immutable`, everything else revalidates.

The blog is the exception: `npm run build` also writes real HTML files for
`/blog` and every `/blog/<slug>` (as both `<slug>.html` and
`<slug>/index.html`), with per-article titles, descriptions, canonical URLs,
Open Graph tags and structured data, plus `sitemap.xml`, `rss.xml` and
`robots.txt`. Hosts serve those files ahead of the SPA fallback.

---

## 🖼️ Images

Source artwork is committed pre-optimized as WebP, in a card variant (~800px)
and a hero variant (~1600px). Add new artwork in both sizes and reference them
from `src/Components/ProjectGallary/projects.js`; a project with `image: null`
renders drawn artwork (`ThreadArt.jsx`) keyed by its category.

---

## 🎨 Design System

Colour, type scale, spacing, elevation and motion are defined as tokens in
`tailwind.config.js`, with shared component classes in `src/index.css`:

- `ink-*`: surfaces; `mist-*`: text (WCAG AA on every ink surface);
  `accent-*`: links and controls (lamp amber); `edge`: hairlines
- `.world-explore`, `-develop`, `-deploy`
  (`src/journey/journey.css`): fixed background/text pairs used as section
  colours on the inner pages
- `.display` / `<Stretch>`: headlines in wide Archivo that widen into place
- `.btn-solid` / `.btn-line` / `.link-line`: controls that take the colours
  of the section they sit on

Colour tokens are CSS variables. The site is dark; `data-theme="light"` on any
element swaps the palette inside it. The blog sets it
on `<html>` via the navbar switch (`src/blog/theme.js`).

### Home page scene

- `stages.js`: copy, order and which side the object sits on
- `glide.js`: finishes a scroll that stops between two stages
- `layouts.js`: where every thread runs in each shape
- `architecture.js`: the objects in the Design diagram, as outlines and solids
- `scene.js`: rendering, morphing, dragging and the stage interactions. It
  lowers resolution, then drops the glow, on slow devices, and stops when off screen
- `land.js`: land mask for the globe, derived from Natural Earth 1:110m

With `prefers-reduced-motion` the scene shows still states with no animation;
without WebGL the stages remain as fully written sections.

Prefer these over one-off arbitrary values so the system stays consistent.

---

## ⚡ Vite + React Setup

This project uses Vite for fast builds and HMR with React support.

Available official plugins:

- `@vitejs/plugin-react` – Babel-based Fast Refresh
- `@vitejs/plugin-react-swc` – SWC-based Fast Refresh (faster builds, used here)

---

## 📫 Contact

- Portfolio: https://harshshah.onrender.com
- LinkedIn: https://www.linkedin.com/in/harsh-shah-9848hs
- Email: harshshah9848@gmail.com

<p align="center"><i>Always learning. Always shipping.</i></p>
