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

Steps 1 to 3 are built; Joe is using it, and what he trips over is being fixed: a review of every page against the canvas (10 December), then one frosted look for every control (11 December), then the fixes from his next look the same day. Step 5, Today redesigned as Home, is built (11 December), with Joe's first changes to it the same day. Step 6, the Today widget redesigned as Home, is built (12 December): Joe chose its design, agreed its specs and said build it; released in 0.2.0, with the fixes from his phone in 0.2.1 (#119) and 0.2.2 (#120). Step 7, Calendar, is built (#121–#125). Step 8, Notes, is built (13 December, #126): Joe chose option A on its canvas, agreed its spec and ADR-0072, and said build it.

## Steps

| # | Step | State | Produces |
|---|---|---|---|
| 0 | **Joe**: the design. Variations on a misty glass look; M1 · Deep chosen; the shadcn components drawn in it; then every page, desktop and phone, dark and light, with a note on each board of what changed | Agreed 9 December. **Done** | The design canvas |
| 1 | **The look everywhere.** Its parts are listed below this table | Built 9 December (#108); the Android app 0.1.17 (#109) | Tokens, shared components, docs |
| 2 | **The cohesion pass.** Joe found parts still in the old look (the Recipes Filters, 9 December): the components that drew their own chips, cards and headings rather than taking the shared ones'. Its parts are listed below this table | Built 9 December (#110) | Components, docs |
| 3 | **The pages' layouts, from the canvas:** Today as cards (Up next with its countdown, Tasks, Meals, Workout, Outfit; a "thoughts to sort" pill); Week's today; a Recipe's hero; the Recipes and Wardrobe weeks. Each with its spec (views/today and the rest) first. Its parts are listed below this table | Built 9 December (#111) | Specs, code |
| 4 | **Joe** uses it, and what he trips over is fixed. Its parts are listed below this table | Started 10 December (#112, #113, #114, #115) | Specs, code |
| 5 | **Home**: Today redesigned (Joe, 11 December): three options on the [Home canvas](https://claude.ai/artifact/NBDKvbRj5i5n3cNxXZispK) (private to Joe), then the top of the page in three more; Joe chose option 2 with option 1's Add menu. Its parts are listed below this table | Built 11 December (#116); Joe's first changes the same day (#117) | Specs, code |
| 6 | **The Today widget**, redesigned from scratch as Home (Joe, 12 December): four designs on the [widget canvas](https://claude.ai/artifact/VEzjrjkNPKMyDZxo83TMt7) (private to Joe); Joe chose 1, "Home, in your pocket", and that a Task's ring ticks it. Its parts are listed below this table | Built 12 December (#118), released in 0.2.0; fixes from Joe's phone (#119, 0.2.1; #120, 0.2.2) | Specs, code, the Android app |
| 7 | **Calendar**: Week and Plan as one blue page of Tasks, Events and Reminders (Joe, 12 December): three rounds on the [Calendar canvas](https://claude.ai/artifact/3ggFjibBqEXVfwQkA58jMA) (private to Joe); then the popups redesigned and Recipes' and the Wardrobe's weeks as one strip of days; then the new popup's switch and More, and dragging on Calendar. Its parts are listed below this table | a. Calendar built 12 December (#121); b. the popups built 13 December (#122); c. the strips built 13 December (#123); d. the new popup and dragging built 13 December (#124); e. opened popups as long as they show built 13 December (#125) | Specs, ADR-0071, code |
| 8 | **Notes**: Thoughts and Lists no longer Types, Notes one page without tabs, and a richer editor (Joe, 13 December): the page and two editors drawn on the [Notes canvas](https://claude.ai/artifact/FfGCpxwMrPPWhhFXDqvFp6) (private to Joe) for him to choose from. Its parts are listed below this table | Canvas drawn and A chosen 13 December; its [spec](../../10-requirements/views/notes.md) and [ADR-0072](../../20-architecture/adr/0072-notes-in-blocks.md) agreed and built the same day (#126) | Specs, ADR, migration, code |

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
  (ItemList): Plan's groups, Thoughts (and Ideas, until they joined the
  Recipes library as cards, 10 December).
- **A page's own search** is round; **the back link** is in the page's
  colour.
- **A Tab's pill** slides without overshooting (Joe, 9 December).

Step 3, the pages' layouts:
- **Today as Cards** (TDY-002 rewritten): Up next, led by what comes next
  with "In 25 min" counting down; Tasks, "3 left"; Meals, Dinner leading
  with its picture, time and servings; Workout; Outfit, each garment's
  photo and name with the day's weather; the thoughts to sort a glass
  pill. Two columns on a computer, one on a phone. The Today widget keeps
  the day in four parts.
- **Week's today** a well ringed by a hairline, the other days unfilled;
  today's date a round pill.
- **A Recipe's hero**: a large picture beside its tags, name, Prep, Cook
  and Serves as figures, what was cooked and its source, the Variation and
  the actions.
- **The Recipes and Wardrobe weeks**: today's date a pill and its wells
  tinted in the page's colour; the Meal plan's slots each a well of their
  own.

Step 4, what Joe trips over:
- **Ideas in the library** (Joe, 10 December; #112): no Ideas tab; an Idea
  is a card among the Recipes, marked "Idea", a state beside Draft and
  Complete. The State filter is pills (Idea, Draft, Complete), any of
  them, as every filter's. Choosing several, Archive takes the Recipes
  only. New idea is laid out as New recipe, its photo first and the name
  not focused; the Idea's popup the same, with Import from its link.
- **The review of every page** (Joe, 10 December; #113): every page,
  popup and menu screenshotted beside its board on the canvas, and what
  still had the old look brought into the new:
  - **Rows under one heading share one Card**, a hairline between each,
    everywhere: Settings' CardRows, the Gym's PanelRows, the Pantry, a
    shop's and a List's lines, a Recipe's ingredients, Wardrobe's lists,
    a template's exercises, and Recently deleted, Archived recipes and
    exercises and Retired garments (they were a card per row).
  - **Settings' Cards** all one shape, their rows inset alike; a row for a
    setting leads with its icon; times and choices in a row are small
    glass pills; Weather a row like the rest.
  - **The steppers** (a template's sets, Gym settings, Serves) glass
    pills; the set popup's a round field with round buttons.
  - **A page's own buttons** at its top right are glass circles, as
    Search (a shop's, a List's, a template's, a workout's "…", a List's
    pin); a Dialog's Close a small glass circle; an Item's popup names
    its Type in its colour.
  - **The wash follows the page's colour**: a shop green, a List yellow,
    the Settings pages about one family in its colour (Recipe lists and
    Archived recipes now green).
  - **A page without Tabs** has its main action in its header: All
    templates, Equipment, Muscle groups.
  - **An overdue Task's ring is red.**
  - **A workout in progress**: the Backlog beside the Session on a
    computer.
  - **A garment's Worn, Last worn and Added** are figures, not tiles.

- **One frosted look for every control** (Joe, 11 December; #114: "the
  new style is a Frosted appearance", after finding a toolbar's search
  and Sort in two other styles beside Filters):
  - **A toolbar's search, Sort, Group and Filters** are the one glass
    pill, each from its shared component: SearchField (now in
    `components/lifeos`), SortMenu and Select `sm` (both the `outline`
    `sm` Button's classes) and the new FiltersButton, in place of five
    pages' own Filters buttons.
  - **Done** is that glass tinted green, still a button, not a pill.
  - **Nothing open or focused is ringed**: a field's edge takes `--ring`
    at 1px (Capture's line too); a glass control brightens.
  - **A menu's highlighted row is a pill**, concentric with the menu, and
    the hand-made lists (LabelPicker, TaskLinker, a garment's brands) use
    the same row (`menuRowClasses`); Search's results 22px.
  - **Icon buttons beside glass ones are glass**: a Recipe's heart and
    "…", an Item page's actions, a dialog header's star, heart, pencil and
    "…" (`GlassIcons` now carries a size).
  - **Week's and Recipes' Week's arrows and Today** share one glass pill;
    a toolbar's Select (Wardrobe, Outfits, the Meal plan) is glass.
  - **The phone's drawer** floated as the computer's, 256px, with Search
    under its name (then changed: see the next step).
  - AddChip is filled as LabelChips' add; ToggleGroup is as wide as its
    items, so Appearance sits in its row's middle; the Planned outfits
    tray is frosted.

- **Joe's next look** (11 December, #115, eleven points):
  - **The drawer** is 240px; on a phone attached to the edges again, full
    height; Search a glass icon button beside LifeOS on both, none in a
    page's header.
  - **A Recipe on a computer**: its photo 300×205 (a third less high);
    its log out of the page, behind "…" → View log, a Dialog twenty to a
    page with PageNumbers; without notes the page is two columns.
  - **Search fields show their icon again** (it was painted over by the
    field's blur: the icon now follows the field).
  - **Pills that are buttons look like buttons**: LabelChips, the
    Wardrobe's ChoiceChips and AddChip are glass (`chipClasses`); an
    "on" FilterChip is glass, "off" stays a quiet outline.
  - **One more card in each row**: 120/150/210px at least on a computer,
    four, three and two across on a phone; at S the corner buttons are
    smaller.
  - **Building an outfit**: search and Sort on one row on a computer;
    Exit and Save outfit, normal buttons, at the builder's foot; on a
    phone the toolbar keeps Group, the outfit icon becoming an X; the
    phone's trays and the choosing bar are frosted like a Sheet.
  - **Planned outfits** stay beside the outfits while choosing.
  - **A one-choice picker in a popup closes on choosing** (a Recipe's
    category, a check of an import's).
  - **Across the app**: the choosing bar and placing bar are frosted;
    Sort and Group fill the row only on a phone, so on a tablet they keep
    their words.
  - Not reproduced: the Groups button shaded after pressing a Recipe's
    heart (asked Joe for the device).

Step 5, Home ([Home](../../10-requirements/views/home.md)):
- **Called Home**, with a house; its title the day ("Today", "Tomorrow",
  "Yesterday", the weekday), the date over it opening a Calendar; ‹ Today ›
  (DayNav, shared with Week) goes from day to day, each day as it will be
  then (a later day takes the Tasks due before it as done, #117).
- **The weather beside the title**, bare and large, as a weather forecast
  has it (#117, from the Met Office's): WeatherIcon, the sky drawn filled
  and in colour, everywhere the weather shows; the high bold over the low
  muted; a minus sign below zero. (#116 coloured the high and low by
  warmth; gone.)
- **"Add"** on a computer and the Fab on a phone, the same AddToDay as
  Week's, now in groups with a line between and 32px tiles (Week's too).
- **The day in sections**, Schedule, Tasks, Outfit, Meals, Workout, every
  row an ItemRow with a 40px lead; done a green tick (`tick`), a Task
  still struck through; the next on today tinted (`next`). Up next,
  FeatureRow, TodayColumns and OutfitGarments are gone; HomeSection and
  HomeColumns in their place.
- **No Thoughts**: the "thoughts to sort" pill is gone.
- **A Task's "…" menu** has no line before "Convert to" when nothing comes
  before it (a done Task's).
- Then (#117): an Item's ticked checkbox filled with its Type's text
  colour and its tick white in light (a Meal's was dark); Outfit's name or
  "3 garments" on the section's right, as Tasks' "1 left"; the Add menu's
  rows 42px, as the canvas drew them.

Step 6, the Today widget ([WID-002](../../10-requirements/cross-cutting/android.md#wid-002--todays-home-on-the-home-screen),
[ADR-0064](../../20-architecture/adr/0064-the-today-widget.md), amended), in this order:
- **a. The specs** (done; Joe: "Agree, go ahead and build it"): WID-002
  rewritten, ADR-0064 amended, the TodayWidget component and the
  widget's tokens, and the documents that name the widget.
- **b. The day's shape** (done): `src/lib/today-widget.ts` makes Home's
  sections from Home's own functions, a Task's "when" and a Workout's
  line moved into `src/lib`; `core_private.today_sections`, on
  `today_cards`' order, answers the same (migration
  `today_widget_home`), with its database tests. The morning digest
  still reads the cards, unchanged.
- **c. The server's part** (done, deployed): `device-plan` adds the
  photos' links and the Wardrobe's place; `notification-action` ticks a
  Task for a device.
- **d. The widget itself** (done, `android/`): the top, the sections and
  rows, the sizes and the fade; photos kept on the phone; the weather
  fetched and its skies as drawables (held to the tokens by
  `tokens:check`); ticking a ring, sent until there is signal; the
  countdown's redraws.
- **e. Release** (done): 0.2.0; Joe found a Task's ring drawn filled and
  "Today" missing on his phone, fixed in 0.2.1; "Today" still missing,
  the date cut short and the words too big, fixed in 0.2.2 by drawing
  every word in dp and holding the rest to the canvas's measures.

Step 7, Calendar ([calendar](../../10-requirements/views/calendar.md),
[ADR-0071](../../20-architecture/adr/0071-calendar.md)), in this order:
- **a. Calendar** (#121): the page, its three tabs (Calendar,
  Unscheduled, Recurring), the month and the chosen day on a phone, the
  agenda with the month beside on a computer, a Task on its start and due
  days, days gone by fainter, the month's dots red for an overdue Task;
  Week and Plan out of the drawer, their addresses opening Calendar; Meals,
  Workouts and Outfits no longer on a week beside them (on Home and their
  own pages). MonthGrid, CalendarColumns and WeekdayDots are new;
  HomeSection takes no icon and a `tone`; a `past` row is faded.
- **b. The popups** (#122): a Task, Event or Reminder, new or open, as
  rows with its essentials first and the rest under More; a new one's
  Task, Event and Reminder switch keeping the title; "Remind me" as a
  dialog of rows (Joe chose rows, 12 December); an Alarm's time with its
  clock in the pill; a Reminder's times grouped by day. FieldRows,
  FieldRow, MoreToggle, AlertPills and TextPill are new; DateField and
  RepeatField take `sm`.
- **c. The strips** (#123): Recipes' and the Wardrobe's Week on a
  computer as one strip of days that scrolls sideways (DayStrip), opening
  two days back, ‹ and › on its edges whenever there are days that way;
  on a phone two weeks of days down the page; a card held lifts straight
  up, ringed in the page's colour, and the space under it fills with it.
- **d. The new popup and dragging** (#124): a new Task, Event or
  Reminder's Type is a ToggleGroup that changes the one popup in place,
  keeping the title, notes, Space, day, repeat and More; More sits on
  the line of Cancel and Save, and the popup grows and shrinks with it.
  On Calendar a row is dragged onto a day of the month (CAL-009,
  ADR-0071 7 amended), only a repeat's occurrence dragged moving.
  ItemDialogShell, ItemDrag and ItemGhost are new; MonthGrid takes
  `drop`.
- **e. Opened popups** (#125): an opened Task's, Event's and Reminder's
  popup is as long as what it shows, no longer 440px on a phone, its More
  at its foot; a Task's Do on is among its essentials, new or opened; a
  popup stays clear of a phone's status bar.

Step 8, Notes (Joe, 13 December), as he asked it. Joe chose A on the
canvas the same day, with three changes: New note after Sort on a
computer, not beside the title; Add a block adds an empty block, with no
menu of kinds (a block holds any mix, from the format bar); and the
canvas should have been drawn from the design system's own components
(now a rule: [Drawing a design](../../30-design/README.md#drawing-a-design)).
The build uses the shared components: SearchField, SortMenu, NoteCard,
NoteGrid, PageAction and LabelPicker, and Labels as the glass `outline`
`sm` Button of Sort and Filters (its count in FiltersButton's corner
Badge) opening a DropdownMenu of CheckboxItems, as the Pantry's Show.
Only the format bar and the block's grip are new, in components.md
first. Its
[spec](../../10-requirements/views/notes.md) and
[ADR-0072](../../20-architecture/adr/0072-notes-in-blocks.md) were agreed
by Joe ("yes, agreed — start building") and built in #126, with every
other document that named Thoughts or Lists. As asked:
- **Thoughts and Lists go as Types**: Joe doesn't use them, and Capture
  will become an AI chat soon, with no "capture a thought". Until then
  Capture's line without a time makes a **Note**, titled with it (Joe).
  None is open now: 35 Thoughts ticked off and 8 Thoughts and Lists
  deleted, all to be deleted for good in the migration (Joe). ADR-0027
  and ADR-0037 are superseded, ADR-0069 4–5 and ADR-0046 amended; the
  Today widget's Thought drawing, `core.list_lines` and its functions go.
- **The page**: no tabs; a SearchField as Recipes'; Labels a dropdown
  (any of several); Sort by edited, created or title; pinned Notes first
  in the one grid, without Pinned and Others headings. A pinned Note's
  pin at its card's top right unpins it; on a computer an unpinned card's
  pin shows on hover.
- **The editor, more like Notion**: bold, italic and underline, on a
  phone too (a bar above the keyboard); bulleted, numbered and check
  lists; two sizes of heading and a divider (no quote); photos, several to
  a Note; a link shows its page's title, not its address. Blocks: a Note
  starts as one block, + under the last adds another, and blocks are
  dragged to reorder (Joe). A chosen over B (every line a block, "/" for
  the menu).
- **Settled in the ADR**: blocks are kept in the Markdown body (ADR-0046)
  between `<!-- block -->` lines, underline as `++…++`, so search and
  exports still read it; photos are `core.attachments` of a new kind,
  `image`, many to a Note, in the `photos` bucket, held on the device
  while offline as a garment's are; a link's title is fetched once, when
  it is pasted, by `link-preview` (no model asked, nothing counted).
- **Built** (#126): the migration deleting every Thought and List and
  dropping `core.list_lines`; Capture making a Note; the Notes page; the
  block editor (TipTap) with the FormatBar, the SelectionBar, NoteBlock,
  LinkCard and NotePhoto, new in components.md; NoteCard's photo, pin
  and richer preview; `core.add_image` and `core.remove_image`. Left: the
  Android Today widget's dead Thought case, until its next native
  release.

Joe's own calls, kept where they differ from the canvas (9 December): the
primary button's words stay dark on its colour ("New recipe"); the
Recipes' State toggle stayed a ToggleGroup, until Joe made it pills (10
December); End workout stays quietly at the workout's foot, as logging a
set is its main action (Joe, 15 November), where the canvas has it in the
header.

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
- On Home (11 December):
  - Its address stays `/today` (`?day=` for another day): the Android
    app, the widget and notifications open it there.
  - A Task to do on an earlier day and not done shows on today and every
    later day, as it will still be there; an earlier day shows only what
    was planned or done on it.
  - The day's sections keep Today's order within them; Schedule takes
    all-day Events and any Type no other section takes; a Shopping list
    goes in Meals.
  - The tick is 20px; the Add menu's tiles are 32px (the canvas's 30px
    isn't a tile size).
  - The weather's icons are LifeOS's own, drawn for it, on the Wardrobe's
    Week too, so the weather looks the same everywhere; the light sun a
    yellower one.
  - A later day takes a Task to do before it as done too, not only one
    due before it.
  - A garment's row is its category, then its colour and brand; any opens
    the day's clothes. A Meal's row is its slot and time, without
    servings.
  - Workout says no count; another empty day says "Nothing this day".
- On the Today widget (12 December):
  - The server's half writes Home's detail lines again in SQL, as Stage
    7b wrote the day's order twice, rather than moving Home's sections
    into a package `device-plan` runs.
  - The countdown is redrawn each minute in the hour before, every five
    minutes before that, so the phone isn't woken every minute all day.
  - A 4 × 2 widget leaves out what's done and gone, so it starts with
    what's still to come; at 2 × 2 there is no weather, no headings and
    nothing done, and rows have their time for detail, as the canvas.
  - The phone fetches the weather itself, as the app does, so the widget
    has it with the app closed.
  - The row titles are 14px, the canvas's, a step under `text-base`, as
    Joe found 15px too big beside the canvas (12 December, 0.2.2).
  - When leaving out what's done would leave a 4 × 2 widget empty, it
    shows everything instead.
  - A done row's lead fades to 55%, as on Home, by colours made for it
    (a widget can't fade by opacity).
  - The tick is sent through `notification-action`, which ticks a Task
    as a notification's Done does (a repeating one moves on).
- The Recipe's title is the page title's size (32px; the canvas's 40px
  isn't a token).
- On a phone, Recipes' Week keeps every day down the page (the canvas
  shows one day with a strip of days, which would be new behaviour).
- From the review of 10 December:
  - A workout in progress has the Backlog beside the Session on a
    computer, as the canvas, where the Gym's spec had one column on a
    computer too (Joe, 1 November).
  - Settings' rows lead with icons chosen for them (a phone or a laptop
    for a device; `calendar` for a calendar, as the app knows no
    calendar's colour; `calendar-plus` for the default; `link` for Not
    connected).
  - The equipment's rows each lead with `wrench`, as the canvas.
  - New template, New equipment and New muscle group sit in the header on
    a computer.
  - Recipe lists' add buttons are named for one ("+ Carb"), as
    Wardrobe's.
  - From 11 December: the glass tint of Done is 22% green mixed in sRGB
    (in OKLCH it drifts red); the Gym's lists keep their Filters as an
    icon (`compact`), being narrow.
  - From Joe's next look: the drawer 240px (Joe: "slightly narrower");
    the cards' least widths 120/150/210px; on a phone at S a garment's
    size pill is hidden; an "on" FilterChip is glass; Group hidden while
    building on a computer (it shows the builder beside); the log's
    filter shown only once there is an entry.
  - Not taken from the canvas, as each would be new: months grouping All
    workouts, ticking ingredients off in Cooking, an Outfits/Garments
    choice on Planned outfits, a calendar's colour dot, Share on a List,
    and Start workout on a template's page.
- On Calendar (12 December):
  - The agenda lists the chosen day and the 13 after it that have
    something on; a computer's ‹ › move a week, the month's a month.
  - A phone's ‹ › choose the 1st of the month (today in this month).
  - Unscheduled holds Someday's Tasks too, as they have no date.
  - It shows what is in my Spaces, as Home does: someone else's Personal
    Item seen through a link is left out (HSH-005 7).
  - An all-day Event leads a day, before untimed Tasks.
  - The Types hidden on Week are no longer read, and nothing is dragged
    (until 13 December: CAL-009).
