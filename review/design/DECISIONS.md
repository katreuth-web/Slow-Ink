# Aura visual overhaul — decisions

Settled as the user confirms them. Nothing here is implemented yet.

## Navigation (settled)

Aura has 23 views — too many for a tab bar, so four tabs plus a menu overflow.

| Tab | Covers |
|---|---|
| Home | home |
| Today | day, practice, rituals, affirm |
| Chart | birth, synth |
| Notebook | notebook |
| More | calendar (week, month, year), manifest, vision, dream, beliefs, coach, selfcare, habits, ikigai, mindmap, script, visualize, wheel, actions |

Notebook is a tab because writing is the most frequent user action; calendar sits in More.
Five slots is the ceiling: 5 x 64px = 320px, the narrowest phone, at the 44px minimum target.

## Open

- Palette. Seven of nine measured competitors use a warm cream/stone/oat/bone background,
  and Plus Jakarta Sans appears in four of them, so that combination no longer differentiates.
  The user is collecting gradients chosen specifically to avoid the occupied band.
- Glass treatment. Round 2 supplied usable numbers: fill #FFFFFF 20%, backdrop blur 40px,
  border #FFFFFF 30%, radius 24px, inner glow 0 0 20px #FFFFFF 20%, shadow 0 20px 40px #000 30%.
  Measured from the Dribbble liquid-glass shot: glass reads best over a neutral mid-grey
  stage (#99A1A5 there), which constrains how saturated a gradient base can be.
- Craft fixes independent of taste: inner radius = outer radius - padding; 44px minimum
  tap targets; visible feedback on save, which Aura currently does silently.
- Performance on older iPhones. Not tested; see the result below.

## Navigation behaviour (settled)

The tab bar collapses on scroll — it shrinks or hides as the page scrolls down and returns on
scroll up, giving a small phone screen back to the content. Taken from the "Smart Collapsing
Navigation" idea in the Trending Navigation Bar Examples shot; the rest of that shot was
agency marketing copy, not patterns.

## Glass performance (measured 2026-12-28)

Tested with `review/glass-test/index.html` on the user's own iPhone (440 x 956 at 3x, a
Pro Max size). No blur, 10px, 20px and 40px all held 60 updates a second, longest pause
23-29 ms, and all four were rated smooth by hand. Blur 40px is therefore usable on this phone.

This is a large, recent model. Buyers on older iPhones are untested, so the blur strength
stays in one CSS variable that can be turned down in one place.

## Reference round 5 (2026-12-28) — notes, nothing settled

The user sent a neumorphism style page and three images of a style that mixes glass with soft,
raised shapes. They are looking up its name. Images are not stored here (public repo, other
people's work). Colours were sampled from the pictures, so they are approximate.

| Image | What it shows | Sampled colours |
|---|---|---|
| A, warm studio | Glass over solid colour blocks, thin lit rim, raised round buttons | orange #F7A94A, teal #07B7A2, violet #65319B, sage glass #A1C8C2, stage #B4ACAA |
| B, iridescent | Bubble-like aqua to pink gradient, glossy capsules | aqua #ADF3F5, sky #6CB3E3, periwinkle #889ADA, violet #9B7EFC, pink #FBA8CB |
| C, soft sunrise | Pastel gradients with a curved edge, thick clear glass, solid pale reading panels | blue #8DACF5, periwinkle #BEBAE2, orchid #E6BDD5, peach #EAD3CD, aqua #78E5E8, panel #DADDE6 |

Proposed, awaiting a yes: glass cards, with soft pressed or raised treatment only on small
things people touch (buttons, checkboxes, sliders, progress tracks, writing areas).

## Home samples (2026-12-28)

`review/home-samples/index.html`. The user compared Sunrise and Studio and prefers **Studio's glass
and glow with Sunrise's background colours**. That mix is the "Blend" look, awaiting their OK on
their phone. If approved it settles the palette and the glass treatment.

Blend: sky #8DACF5 > #BEBAE2 > #E6BDD5 > #F6D3C4, ink #1F2648, accent #F7A94A (dark text on it),
done #4C62C9, glass white 60%, blur 40px, rim #FFF3DF, warm glow rgba(255,200,120,.75) 20px.

## Reference round 6 (2026-12-28) — notes, nothing settled

Seven designs plus two captioned screenshots that may name the style: "Neo-Apple" (features listed:
neo-glassmorphism, iridescent blue-pink-purple gradients, gel-like buttons, tactile controls) and
"Nature-Tech" (semi-transparent gradient panels, stone textures, water droplets). Working name for
Aura's style: **neo-glassmorphism**. Images not stored.

Most of this round sits on beige, stone or blush, the crowded competitor band, so take details
and keep the Blend sky. Proposed, awaiting a yes:
- Edge glow that is brighter in places, as if light catches the rim, instead of even all round.
- Moon disc as a softly shaded pink-to-orange-to-gold orb.
- Fine rose-gold curved line as an accent, sparingly.
- Main button with a soft halo.
Skip: rocks, snowflakes, 3D props, tilted glass tiles.

The user approved trying all four. They are the "Blend+" look in `review/home-samples/`, beside
the unchanged Blend. Which of the two to build is still open.

2026-12-28: the user likes both Blend and Blend+, and expects the choice to come down to background
colours. They will send favourite gradients next; hold the choice until then. They also like the
**box glow** on a retro-futurism style page (neon: crisp bright edge line, tight glow, wider faint
glow). Only the glow, not the rest of that style. Proposed, awaiting a yes: that three-layer glow in
Aura's own colours on light backgrounds, at full strength in dark mode, where neon reads best.

## Gradient candidates (2026-12-28) — the user is narrowing these down

Sixteen sent. Codes are as printed on the images. The number is how strongly a white edge line
shows against the start / middle / end (the "Add Some Steam" tan is 2.02; near 1 is invisible).

| Gradient | Codes | White line |
|---|---|---|
| Light Blue White to Soft Red | F0F9FF, FCA5A5 | 1.07 / 1.42 / 1.90 |
| Coral Seas (printed codes garbled; sampled) | F8955F, FBAA70, FECF8B | not measured |
| Orange to peach | FF9C60, FFD6B8 | 2.06 / 1.67 / 1.35 |
| Cream to aqua | EAE5C9, 6CC6CB | 1.27 / 1.60 / 1.99 |
| Mint to peach | A0EACF, FED7B8 | 1.38 / 1.39 / 1.34 |
| Lavender to plum | CAB9F1, 71254E | 1.79 / 4.02 / 10.11 |
| Orange to pink | FD9869, FEC9C9 | 2.13 / 1.76 / 1.46 |
| Olive to mint | 849B5C, BFFFC7 | 3.08 / 1.80 / 1.14 |
| Lilac to aqua | EAD6EE, A0F1EA | 1.37 / 1.34 / 1.29 |
| Ocean Sunset | 0F2027, 2C5364 | 16.72 / 12.10 / 8.31 |
| Navy to aqua | 0D4671, 92E1E2 | 9.85 / 3.43 / 1.49 |
| Pink to magenta | E4729F, 78104D | 2.91 / 5.50 / 10.61 |
| Teal to ice | 1B6572, B9EFFF | 6.66 / 2.61 / 1.25 |
| Crystal Blue | AECDFE, D8ECFF | 1.62 / 1.40 / 1.21 |
| Sea Foam | 4AC1FF, 79FFB2 | 2.03 / 1.59 / 1.25 |
| Teal to pale green | 07A3B2, D9ECC7 | 3.05 / 1.97 / 1.25 |

Suggested shortlist, awaiting the user: lavender to plum, orange to pink, navy to aqua, Ocean Sunset
(night), and a "dawn" sky mixed from their picks: AECDFE, CAB9F1, FEC9C9, FD9869.

The user approved trying that shortlist. All five are in `review/gradient-samples/` as Plum, Dawn,
Sunset, Ocean and Night, with the stronger partial-edge glow (white-hot line, tight glow, wide faint
glow) colour-matched to each. Awaiting their pick. Lowest text contrast measured: 4.75 to 1.
Build note: a glow that extends past the screen edge widens the page on phones; clip it.

## Recolour first (2026-12-28)

The user chose to try new gradients on Aura as it is before any rebuild. The violet theme is now
**Dawn** (light) and **Night** (dark), on the working branch only. It is still stored as `violet` so
saved planners keep working. Rose, Ocean and Meadow are unchanged. On hold until they ask: glowing
edges, glowing moon, new Home layout, five-tab bar. Awaiting their verdict on a phone.

**Verdict, same day.** Night: loved, keep. Dawn (blue, lavender, pink, orange): rejected, they don't
want orange and purple together. Peach and Coral were tried and passed over. The light side is now
**Blush**: cream `#ffe7da` to dusty rose `#bb6666`, from a palette they sent ("Love it!!"). They also
liked **Sunset** (`#fd9869` to `#fec9c9` with orange buttons), so it is kept as a comparison on the
private preview page only, not in Aura. Still stored as `violet`.

**Rose replaced by Sunset (user approved).** `#fd9869` to `#fec9c9` with orange buttons, still stored
as `rose`. It has its own ember dark side (`#1f0d09` to `#5c2a1c`), designed by Claude and awaiting
their verdict. Themes are now Blush, Sunset, Ocean, Meadow. The private page no longer needs its
Blush / Sunset switch.

**Sunset's dark side changed (user approved).** Ember rejected: "I'm not sure the ember fits with
Aura's theme." It now uses Night's teal sky with peach buttons, progress ring and headings.
Awaiting their verdict on a phone.
