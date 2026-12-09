# Plan: the Deep look

**Outcome:** the whole app feels cohesive, fluid, and fun and pleasing to
use. Every page is drawn in the Deep look Joe chose: glass, pills and rings,
brighter Type colours, Inter, and motion that answers the hand
([ADR-0070](../../20-architecture/adr/0070-visual-direction-deep.md)).

**State:** started 9 December 2026, at Joe's asking, alongside the stages.
Its design is agreed:
- the variations, from which Joe chose M1 · Deep;
- the shadcn components in it;
- every page, on
  [LifeOS — Deep, every page](https://claude.ai/artifact/JXiiV165Djx7aNqdu6UKxi)
  (private to Joe).

Step 1 is built; step 2 is next.

## Steps

| # | Step | State | Produces |
|---|---|---|---|
| 0 | **Joe**: the design. Variations on a misty glass look; M1 · Deep chosen; the shadcn components drawn in it; then every page, desktop and phone, dark and light, with a note on each board of what changed | Agreed 9 December. **Done** | The design canvas |
| 1 | **The look everywhere.** Its parts are listed below this table | Built 9 December (#108); the Android app 0.1.17 (#109) | Tokens, shared components, docs |
| 2 | **The pages' layouts, from the canvas:** Today as cards (Up next with its countdown, Tasks, Meals, Workout, Outfit; a "thoughts to sort" pill); Plan's day cards; Week's today; a Recipe's hero; the Recipes and Wardrobe weeks. Each with its spec (views/today and the rest) first | Next | Specs, code |
| 3 | **Joe** uses it, and what he trips over is fixed | | |

Step 1, the look everywhere:
- **Tokens:** the Deep colours, glass, the page's wash, radii, type,
  shadows and motion ([tokens](../../30-design/tokens.md)).
- **Inter** in place of Plus Jakarta Sans.
- **Shared components restyled:**
  - pill buttons that give when pressed;
  - an Item's checkbox a ring whose tick pops;
  - a sliding Tab indicator;
  - glass outline buttons, toggles, menus, dialogs, toasts and drawer.
- **Search** at the top right beside Capture.
- **The phone's top bar** without fill or brand.
- **The page opening:** its title and Cards rise in.
- **The app icon** in the new colours, and the Android app's colours and
  font.
- **The no-connection page** in the new look.

## What Joe can revert

The canvas was followed, with these small calls of Claude's, each easy to
undo:
- Overlays blur the page 2px rather than more, so it stays legible behind
  a dialog.
- Cards are translucent but not blurred, so long pages scroll smoothly.
  Only what floats is glass.
- A phone's dialogs stay centred: the canvas's bottom sheet with a grab
  handle would promise dragging to close, which isn't built.
- The light theme's Type colours are a little darker as text than on the
  canvas, to reach 4.5:1 on the page, a card and their own tint.
- The page title is 28px on a phone (32px on a computer).
