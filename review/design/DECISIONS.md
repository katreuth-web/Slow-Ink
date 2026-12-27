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
- Performance. Heavy backdrop-filter must be measured on the user's own iPhone before
  it goes everywhere.

## Navigation behaviour (settled)

The tab bar collapses on scroll — it shrinks or hides as the page scrolls down and returns on
scroll up, giving a small phone screen back to the content. Taken from the "Smart Collapsing
Navigation" idea in the Trending Navigation Bar Examples shot; the rest of that shot was
agency marketing copy, not patterns.
