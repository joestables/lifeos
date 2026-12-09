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

Steps 1 and 2 are built; step 3 is next.

## Steps

| # | Step | State | Produces |
|---|---|---|---|
| 0 | **Joe**: the design. Variations on a misty glass look; M1 · Deep chosen; the shadcn components drawn in it; then every page, desktop and phone, dark and light, with a note on each board of what changed | Agreed 9 December. **Done** | The design canvas |
| 1 | **The look everywhere.** Its parts are listed below this table | Built 9 December (#108); the Android app 0.1.17 (#109) | Tokens, shared components, docs |
| 2 | **The cohesion pass.** Joe found parts still in the old look (the Recipes Filters, 9 December): the components that drew their own chips, cards and headings rather than taking the shared ones'. Its parts are listed below this table | Built 9 December (#110) | Components, docs |
| 3 | **The pages' layouts, from the canvas:** Today as cards (Up next with its countdown, Tasks, Meals, Workout, Outfit; a "thoughts to sort" pill); Week's today; a Recipe's hero; the Recipes and Wardrobe weeks. Each with its spec (views/today and the rest) first | Next | Specs, code |
| 4 | **Joe** uses it, and what he trips over is fixed | | |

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

Step 2, the cohesion pass:
- **Chips** filled with glass, no outline, weight 500; the chosen one in
  the page's tint with a tick: Labels, a filter's values, the Wardrobe's
  choices, the Pantry's Out of stock and Required, capture's quick times.
  Week's key on is filled; what adds (AddChip, a chart's line) is clear
  with a hairline, as the canvas's add pill.
- **The Filters panel**: a tile in the page's colour, Reset as a coloured
  link, no line under its heading.
- **Cards' headings** lead with a small tile in the page's colour: a
  Recipe's Ingredients, Method, Notes and Log; the Gym's Today, Recent
  workouts, Templates, Coverage and Best sets.
- **Picture cards** (a Recipe, a garment, an outfit): the picture inset
  and rounded inside the glass card.
- **Rows under one heading share one card**, a hairline between each
  (ItemList): Plan's groups, Thoughts, Ideas.
- **A page's own search** is round; **the back link** is in the page's
  colour.
- **A Tab's pill** slides without overshooting (Joe, 9 December).

Joe's own calls, kept where they differ from the canvas (9 December): the
primary button's words stay dark on its colour ("New recipe"), and the
Recipes' State toggle stays a ToggleGroup, as it suits S, M and L.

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
- A filter's values keep their "+" (the canvas has none), so choosing one
  never moves anything: the tick takes the plus's place (RCP-001).
- Search fields and toolbars keep their 32px height (the canvas's are
  38px), so toolbars don't grow.
