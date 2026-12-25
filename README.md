# Visual Lexicon

A visual prompting dictionary, Slop Converter, and reverse-lookup reference for web design, app design, animations, game feel, graphics, and lighting.

- **Explorer / Matrix / Index / References** — browse visual techniques with live Before/After comparisons and curated reference archetypes.
- **Focus Orbit Graph** — explore the 6 domains visually, click any domain to expand its terms as miniature preview cards, and trace cross-domain bridges.
- **Slop Converter** — turn vague prompts (e.g. *"looks flat"*, *"feels stiff"*, *"make it pop"*) into concrete, prompt-ready techniques with a live prompt tray (`Image Gen`, `Web / CSS`, `Godot 4`).
- **Zero-API Reverse Lookup** — describe what you see for instant matches, or copy a ready-to-paste **Screenshot Prompt** for your own AI platform (ChatGPT, Gemini, Claude, etc.). Toggle **Include annotated image generation prompt** to have image-gen-capable AIs label parts of your screenshot like the Visual Reference Library.

> **Privacy:** Visual Lexicon runs 100% locally in your browser. It requires **no API keys**, sends **no data** to external servers, and stores only your theme preference, prompt tray, and local usage counts in `localStorage`.

---

## Requirements

- [Node.js](https://nodejs.org/) (v18 or newer) — includes `npm`.

---

## Quick Start (Windows — Double-Click Launcher)

1. Click **Code → Download ZIP** on GitHub and extract the folder anywhere on your computer (or clone the repo).
2. Double-click **`Launch Lexicon.bat`**.
   - On the first run, it installs dependencies automatically (`npm install`).
   - It then starts the local server and opens Visual Lexicon in your default browser.
   - Keep the terminal window open while using the app; close it when you're done.

> **Why a `.bat` file instead of opening `index.html` directly?**
> Modern browsers block ES module scripts (`<script type="module">`) when opened over `file://`. The launcher starts a tiny local Vite server (`localhost`) so every asset, demo, and reference loads cleanly.

---

## Manual Install (Windows, macOS, Linux)

```bash
git clone https://github.com/personifyied/visuallexicon.git
cd visuallexicon
npm install
npm run dev
```

Then open the URL printed in your terminal (usually `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

This builds static files into `dist/` and serves them locally for preview.

---

## Deployment (Zero-Install Option for Visitors)

Since this is a static React + Vite app with `base: './'` already configured in `vite.config.js`, you can deploy `dist/` to **GitHub Pages**, **Vercel**, or **Netlify** so anyone can open it directly from a URL without installing Node.js.
