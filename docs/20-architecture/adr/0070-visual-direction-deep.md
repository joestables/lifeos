# ADR-0070: Visual direction: Deep — glass, pills and motion

**Status:** Provisionally agreed · 2026-12-09 (Joe)

Amends [ADR-0041](0041-visual-direction.md) (the look: Stone's filled
surfaces, Plus Jakarta Sans, 12px controls and 18px cards) and
[ADR-0026](0026-navigation-drawer.md) (Search left the drawer's header, and came back to it on 11 December).

## Context

Joe wants the whole app to feel cohesive, fluid, and fun and pleasing to
use. On 9 December 2026 he chose **M1 · Deep** from a set of variations on
a design canvas. He then saw every page drawn in it
([LifeOS — Deep, every page](https://claude.ai/artifact/JXiiV165Djx7aNqdu6UKxi),
private to Joe) and agreed the design. What colour means is unchanged
([ADR-0043](0043-colour-by-type.md)): Deep changes how things look and
move, not what they say.

## Decision

- **Deep surfaces:**
  - The page: near-black with a cool cast in dark, pale blue-grey in light.
  - Its top carries a soft **wash** of colour: neutral slate on Home, Week,
    Search and Settings, and the page's Type colour on a page about one
    family of Types.
  - Cards are translucent.
  - The drawer, menus, popovers, dialogs, toasts and buttons that aren't
    primary are **glass**: white fill, a lit rim, and the page blurred
    behind.
- **Pills and rings:**
  - Buttons, toggle groups, drawer items and the floating button are fully
    round.
  - An Item's checkbox, which carries a Type colour, is a 22px ring.
  - Chips are filled with glass, never outlined; the chosen one takes the
    page's tint. Only what adds ("+ Fit") is clear, with a hairline.
  - Cards are rounded 22px, dialogs 26px. A Card's heading leads with a
    small tile in the page's colour; a picture sits inset and rounded
    inside its card; rows under one heading share one Card, a hairline
    between each.
- **Brighter Type colours**, the same hues: their values are re-solved so
  text still reaches 4.5:1.
- **Inter** replaces Plus Jakarta Sans, at the same four weights. Body
  text goes to 15px, page titles to 32px.
- **Motion that answers the hand**, on tokens:
  - what is pressed gives a little;
  - a tick pops in;
  - a Tab's indicator slides, settling without overshoot (Joe, 9
    December);
  - dialogs and menus grow from 96%;
  - a page's title and Cards rise in, 30ms apart;
  - the skeleton has a sheen.
  - All of it is off with reduced motion.
- **Search in the drawer**, a glass circle at the end of the name's row, on
  a phone and a computer (Joe, 11 December; until then at the top right of
  a computer's page, beside Capture).
- **The phone's top bar has no fill and no brand:** the menu as a glass
  circle on the left, Capture on the right.
- **The drawer floats** on a computer: 12px in from the window's edges,
  rounded, glass; on a phone a Sheet attached to the edge; 240px on both
  (Joe, 11 December).
- The app icon, the Android app's own colours and font, and the
  no-connection page follow these values, as they follow the tokens.

The values are in [tokens](../../30-design/tokens.md), the parts in
[components](../../30-design/components.md), and their use in
[patterns](../../30-design/patterns.md).

## Consequences

- Glass blurs what is behind it, which costs drawing time. Cards are
  translucent without a blur, so a long list scrolls smoothly; only what
  floats is blurred.
- A page's opening motion moves only its title, its Cards and its Tab
  panels. A box that holds the floating button never moves, since a moving
  parent would carry the button with it.
- Every component draws from the shared ones, so none keeps the old look
  by drawing its own chips, cards or headings (the cohesion pass, after
  Joe found the Recipes Filters still in it, 9 December).
- The canvas's page layouts, the [Deep plan](../../50-progress/plans/deep.md)'s
  third step: Today in Cards (Up next, Tasks, Meals, Workout, Outfit), so
  Today no longer groups the day into four parts; since 11 December Today is **Home**, its Cards become sections
  (Schedule, Tasks, Outfit, Meals, Workout) of alike rows, done a green
  tick, the day's weather beside its title
  ([Home](../../10-requirements/views/home.md)); Week's today a
  well; a Recipe's hero; today in the page's colour on the Recipes and
  Wardrobe weeks.
- The Today widget redesigned from scratch as Home made small (Joe, 12
  December, "Home, in your pocket"; agreed and built): Home's sections and rows
  on `--popover` without its blur, a Task's ring ticking it
  ([ADR-0064](0064-the-today-widget.md), amended).
- A review of every page against the canvas (Joe, 10 December, finding
  components that hadn't changed): rows under one heading share one Card
  with a hairline between each, wherever they are (Settings, the Gym's
  Cards, the Pantry, a shop, a List, ingredients, Wardrobe's lists, a
  template's exercises, the archive pages); the small Select and the
  steppers are glass pills; a page's own header buttons and a Dialog's
  Close are glass circles; a page in a colour of its own takes its wash;
  Settings' rows lead with icons; a page without Tabs has its main action
  in its header; an overdue Task's ring is red; a workout's Backlog sits
  beside its Session on a computer.
- **One frosted look for every neutral control** (Joe, 11 December, after
  the review: "the new style is a Frosted appearance"): a toolbar's
  search, Sort, Group and Filters are the one `outline` `sm` glass pill,
  each drawn by its shared component (SearchField, SortMenu, Select `sm`,
  FiltersButton); a toggle that is on (Done) is that glass tinted green,
  still a button; icon buttons beside glass ones are glass circles (a
  Recipe's heart and "…", an Item page's and a dialog's header); Week's
  arrows and Today share one glass pill. Open or focused, nothing is
  ringed: a field's edge takes `--ring` at 1px, glass brightens. A menu's
  highlighted row is a pill, concentric with the menu.
- **No blur behind a control in the page on a touch screen** (23 December,
  asked for speed; for Joe to see): the fill, rim and shadow stay, so it
  looks all but the same, as nothing passes behind it, while the blur made
  each frame of scrolling Recipes three times the work (10.2 ms to 3.5 ms).
  What floats keeps its blur, as does everything on a computer.
  `--backdrop-control` in the theme decides
  ([tokens](../../30-design/tokens.md#colour-glass)).
- Not taken from the canvas: a phone's dialog as a bottom sheet with a grab
  handle. The handle promises dragging to close, which would be new
  behaviour; dialogs stay centred.
