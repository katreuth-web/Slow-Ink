# Slow-Ink

Digital planners sold as products: **Aura** (manifestation / astrology), **Life**, **Pearl**, **Sage**.
Owner works entirely from an iPhone — no computer at any point. Explain things in plain English.

## Stack
Static HTML5. No build step, no framework, no package manager. IIFE modules on a `window.Aura`
namespace (`A.views`, `A.card`, `A.head`, `A.esc`, `A.save`, `A.astroText`, `A.aspectText`, ...),
plain CSS with `html[data-mode]` / `html[data-theme]` attributes (not `prefers-color-scheme`),
localStorage for all user data. Scripts are listed in `aura-planner/index.html` and load in order.

## Astronomy
Astronomy Engine 2.1.19 (MIT, vendored at `aura-planner/vendor/astronomy.browser.min.js`) computes
the real birth chart. Verified against JPL Horizons. Fonts are SIL OFL and served locally.
Licences are shipped in `THIRD-PARTY-LICENSES.txt`.

## Delivery
GitHub Pages deploys from `main` via `.github/workflows/pages.yml`.
**iOS Quick Look runs no JavaScript** — proven on-device. An interactive planner cannot be sold as a
ZIP to iPhone buyers; it must be a hosted link. See `review/ios-probe/RESULT.txt`.

## Rules
- Develop on `claude/digital-planner-tech-stack-ecj5hf`. Merge to `main` only on explicit approval.
- Copy promises no outcomes. Aura is a reflection and intention-setting tool (`aura-planner/README.md`).
- All work must be 100% original. No copied code, no licensing commitments.
- Repo is currently public — must go private before selling.

## Responses
Concise. No overengineering. No unrequested extras.
