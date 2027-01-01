# M84 Patch

> **Open-Source Visual UI Editor & AI Patch Engine for Product Designers, UX/UI Designers & Vibecoders** — *Point. Tweak. Copy `# Visual UI Patch`. Zero inline CSS.*
>
> **Live Site**: [m84patch.vercel.app](https://m84patch.vercel.app) · **Changelog**: [m84patch.vercel.app/changelog](https://m84patch.vercel.app/changelog) · **Live Playground**: [m84patch.vercel.app/demo](https://m84patch.vercel.app/demo) · **License**: MIT · **Created by**: [Moslih84](https://moslih84.vercel.app)

![M84 Patch v2.1 Swift & Master Studio](docs/assets/social-linkedin-v21.jpg)

---

## Works with ALL AI Tools

**M84 Patch** exports a clean, structured `# Visual UI Patch` prompt compatible with **any AI coding assistant**:
- **ChatGPT (GPT-4o / o3 / Codex)**
- **Claude (Claude.ai, Claude Code, HTML Artifacts)**
- **Google Antigravity (global Skill included)**
- **Cursor · Windsurf · GitHub Copilot · Gemini · v0 · Bolt · Lovable · etc.**

---

## Why M84 Patch?

Describing visual UI tweaks in plain text to an LLM (*"nudge this button up, add a bottom arc to the hero, swap these two cards, apply the primary design-system token"*) burns 10 back-and-forth prompts.

**M84 Patch** injects a Figma-like visual editor (isolated inside a **Shadow DOM**, zero external dependencies) directly onto your **`localhost`** (Next.js, Vite, React, HTML), any **staging/live site**, or a **standalone HTML artifact**. In 1 click, it copies a structured **`# Visual UI Patch`** that your AI applies cleanly to your CSS, Tailwind classes, and `:root` tokens (**zero inline `style=""`**, 8 px grid, WCAG 2.1 AA, role-based unification).

---

## Key Features

| Category | Capabilities |
| :--- | :--- |
| **Shadow DOM Isolation** | Closed Shadow DOM (`mode: 'closed'`) — editor UI never collides with Tailwind, Next.js, or production stylesheets. |
| **Floating Figma Fill & Gradient Studio** | Draggable studio outside the panel with `Custom | Libraries` (Grid/List), Solid, Linear/Radial/Conic gradients (3 stops, movable radial center `cx/cy`, unlimited spread `12%–250%`, on-canvas vector handles), BG Image & BG Video (`prefers-reduced-motion`). |
| **10 Visual Blocks & Live Loaders** | Re-architect `Hero`, `Navbar` (`Floating Pill`!), `Features`, `Pricing`, `Loaders` (5 live animated Skeleton/Spinner/Dots/Shimmer previews), `Testimonials`, `Stats`, `FAQ`, `CTA`, and `Footer` while keeping your real content & Design System. |
| **Layout Grid (12 / 8 / 4) & Auto Dark Mode** | Interactive column grid overlay (`G`) with vertical drag scrubbing + Dark Mode Studio (`D`) with live preview toggle (hide visually while keeping in exported Patch) & separate dark element overrides. |
| **Sticky WCAG 2.1 AA Validator + Fix All** | Real-time contrast math (gradient-aware!), touch target, `img[alt]`, labels & heading hierarchy audit on Selected Section or Full Page + 1-click batch **`Fix All Contrast Issues`**. |
| **Layers, `:hover/:focus`, Shapes & Motion** | Searchable Figma Layers tree, live `:hover`/`:focus` editing, 13 responsive `%` masks + rounded SVG `Blob` + Pen Polygon tool + Favorites (max 5), Motion Studio, Custom Scoped CSS chips, `DESIGN.md` live theme applicator & Privacy Mode export. |

---

## 4-Step Overview

| 1. Swift Mode (`10s` global restyle) | 2. Master Mode (`Grid View` + `Search`) |
| :---: | :---: |
| ![Step 1](docs/assets/v21-step-1-swift.png) | ![Step 2](docs/assets/v21-step-2-master.png) |
| **3. Mobile Breakpoints (`12/8/4`)** | **4. 1-Click Design Styles & Fonts** |
| ![Step 3](docs/assets/v21-step-3-mobile.png) | ![Step 4](docs/assets/v21-step-4-styles.png) |

---

## Installation — 4 ways to launch

### 1. One-line script (no install)
Add this to any dev page (HTML, Next.js, Vite), then press **`Alt+E`**:
```html
<script src="https://m84patch.vercel.app/m84-patch.js" defer></script>
```
If your site sends a strict Content-Security-Policy, use the Chrome extension instead.

### 2. CLI (npx, zero dependencies)
```bash
npx github:moslihayoub/M84-Patch          # add the dev script to your project
npx github:moslihayoub/M84-Patch serve .  # preview a folder without editing files
npx github:moslihayoub/M84-Patch remove   # remove the script
```

### 3. Chrome Extension Manifest V3 (`localhost` + live/staging sites)
1. Download **[m84-patch-chrome-extension.zip](https://m84patch.vercel.app/downloads/m84-patch-chrome-extension.zip)** and unzip it (or run `npm run build` and use `dist/chrome-extension/`).
2. Open `chrome://extensions` in Chrome / Brave / Edge / Arc.
3. Enable **Developer mode** (top right) → click **Load unpacked** → select the unzipped folder.
4. Press **`Alt+Shift+M`** or click the **M84 Patch** toolbar icon on any tab.
5. To update: download the new zip, replace the folder, then click **Reload** on the extension card.

### 4. Claude.ai / Antigravity Skill (HTML artifacts)
- **Direct download**: **[m84-patch-skill.zip](https://m84patch.vercel.app/downloads/m84-patch-skill.zip)** (`SKILL.md` + `m84-patch.html`).
- **Claude.ai**: upload `m84-patch-skill.zip` in Skills.
- **Antigravity**: run `npm run sync-skill`.

## Development (zero npm dependencies)
```bash
npm run build   # regenerate dist/, demo/ and docs/
npm run check   # build + syntax check + CLI check (also run by GitHub Actions)
npm run serve   # http://localhost:4173
```
The version number lives in `package.json`.

---

## Author & License

- **Created by [Moslih84](https://moslih84.vercel.app)** (Ayoub Moslih — Product & UX/UI Designer)
- **Official Website**: [https://m84patch.vercel.app](https://m84patch.vercel.app)
- **License**: [MIT](LICENSE) — Free to use, modify, and share.
