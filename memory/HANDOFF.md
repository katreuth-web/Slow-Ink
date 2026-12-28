# Handoff — read this first

Last updated 2026-12-28. Branch: `claude/digital-planner-tech-stack-ecj5hf`.

## Who and what

Kimberly builds and sells digital planners: **Aura** (manifestation / astrology), Life, Pearl, Sage.
She works **entirely from an iPhone and has never used a computer for any part of this project**.
She is a capable beginner — explain in plain English, no jargon without a definition.
She is the decision-maker on all product and design calls; propose, don't assume.

## Standing rules (do not break these)

- Develop on `claude/digital-planner-tech-stack-ecj5hf`. **Merge to `main` only on her explicit approval.**
- Copy promises no outcomes. Aura is a reflection and intention-setting tool. No "this will manifest X".
- All work 100% original. No copied code. No licensing commitments, no purchases.
- Absence of a published licence is **not** permission.
- The repo is public and must go private before selling. Her call on timing.

## Where the project stands

Aura's astronomy foundation is **done and live on `main`** (commit `5eecf5c`): a real birth chart from
Astronomy Engine 2.1.19, verified against JPL Horizons, with per-pair aspect readings covering all 225
planet-pair/aspect combinations. Six verification suites, 232 assertions, 0 failures.

**Settled, not yet built — the visual overhaul.** She sent 41 design reference images across four rounds
plus two Dribbble links, and more rounds are coming. See `review/design/DECISIONS.md` for what is settled
and what is still open. The short version:

- Direction: liquid glass over warm light. This is an evolution of Aura's existing glassmorphism,
  not a rebuild.
- Navigation: **Home · Today · Chart · Notebook · More** (Aura has 23 views; calendar goes in More).
  The bar collapses on scroll.
- Open: the palette. Seven of nine measured competitors use a warm cream/stone/oat background and
  four use Plus Jakarta Sans, so that combination no longer differentiates. She is collecting
  gradients chosen specifically to avoid that occupied band. She will send the spec/rule sheets last.

## Hard-won facts worth not rediscovering

- **iOS Quick Look runs no JavaScript.** Proven on her own device with a purpose-built probe.
  An interactive planner cannot be sold as a ZIP to iPhone buyers, however packaged. It must be a
  hosted link. Details and the probe in `review/ios-probe/`.
- Thirteen competitors analysed in `review/competitors/NOTES.md`, with palettes and typefaces
  measured in-browser and 14 screenshots. None of them contains any real computation — Aura's
  genuine chart engine is the differentiator.
- Astronomy Engine is MIT and explicitly permits selling. All four fonts are SIL OFL, served locally.
  Notices ship in `THIRD-PARTY-LICENSES.txt`. Licensing is clear for the current product.
- The 41 reference images were never saved in the repo. Ask her to resend favourites; save written notes
  only, not the images (public repo, other people's work).

## Still to do

- Build the visual overhaul once the remaining image rounds are in. One screen first (Home),
  on her phone, before touching the rest.
- Glass speed is measured: 40px blur is smooth on her iPhone (see DECISIONS.md). Older iPhones are
  untested; try one with `review/glass-test/` before launch if possible.
- Build the DEMO flag and scope gating: birth chart + Daily Practice fully working and saving;
  planner/notebook on sample data; export paid.
- Rename Aura — a competitor on Etsy already uses the name. She has replacements picked out.
  Trademark check offered, not yet done.
- Make the repo private (she has "one or two small things" to add first, not yet specified).
- Carried: expanded chart (lunar nodes + Mean Black Moon Lilith only) as its own milestone.

## Session note

Two plugins caused persistent noise: `blue-collar-governance-plugin` (a "Foreman's Walk" gate that
blocks closeout and writes `.anchor/` state files needing constant commits) and `token-optimizer`
(injects context warnings and blocks reading image files). She removed both. If `.anchor/` commits
and image-read blocks are gone, it worked.
