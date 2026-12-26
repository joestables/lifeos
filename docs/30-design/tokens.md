# Design tokens

*[`src/styles/theme.css`](../../src/styles/theme.css) holds these values.
Change both together: `npm run tokens:check` fails CI if they differ, or if
the theme defines a variable this page doesn't list
([design system](README.md#enforcement)). Names follow shadcn/ui's theme
variables, plus LifeOS's own (marked †).*

Colours are OKLCH. "fg" is short for foreground.

## Colour: neutral theme

The Deep look ([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)):
a near-black page with a cool cast in dark, a pale blue-grey in light, and
surfaces of frosted, translucent white over it.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--background` | `oklch(0.949 0.008 271)` | `oklch(0.115 0.009 267)` | The page behind everything |
| `--foreground` | `oklch(0.16 0.015 272)` | `oklch(0.97 0.004 271)` | Text, icons by default |
| `--card` | `oklch(1 0 0 / 72%)` | `oklch(0.197 0.016 274 / 80%)` | Cards, list rows, sheets: translucent, without blur |
| `--card-foreground` | = `--foreground` | = `--foreground` | |
| `--popover` | `oklch(1 0 0 / 92%)` | `oklch(0.229 0.02 276 / 88%)` | Menus, popovers, dialogs: frosted with `--backdrop` |
| `--popover-foreground` | = `--foreground` | = `--foreground` | |
| `--ink` † | `oklch(0.16 0.015 272)` | `oklch(0.97 0.004 271)` | The neutral primary |
| `--ink-foreground` † | `oklch(1 0 0)` | `oklch(0.16 0.015 272)` | Text on ink |
| `--primary` | = `--ink` | = `--ink` | Main action, checked, selected; becomes the page's Type colour on a page about one Type family |
| `--primary-foreground` | = `--ink-foreground` | = `--ink-foreground` | |
| `--secondary` | `oklch(0.284 0.057 269 / 7%)` | `oklch(1 0 0 / 10%)` | Secondary buttons and badges |
| `--secondary-foreground` | = `--foreground` | = `--foreground` | |
| `--muted` | `oklch(0.284 0.057 269 / 6%)` | `oklch(1 0 0 / 8%)` | Quiet fills: tracks, skeletons, kbd, core tiles |
| `--muted-foreground` | `oklch(0.522 0.023 273)` | `oklch(0.713 0.016 273)` | Secondary text, meta, placeholders |
| `--accent` | `oklch(0.284 0.057 269 / 6%)` | `oklch(1 0 0 / 8%)` | Hover, highlighted menu item, selected tab |
| `--accent-foreground` | = `--foreground` | = `--foreground` | |
| `--border` | `oklch(0.284 0.057 269 / 8%)` | `oklch(1 0 0 / 8%)` | Dividers: the hairline between rows in one Card (ItemList, CardRow and the other rows, [components](components.md)); off-state chips |
| `--hairline` † | `oklch(1 0 0 / 80%)` | `oklch(1 0 0 / 7%)` | The 1px edge on cards and rows: a white rim in light, a faint one in dark |
| `--input` | `oklch(1 0 0 / 60%)` | `oklch(1 0 0 / 8%)` | Filled input background |
| `--input-strong` † | `oklch(0.252 0.037 272 / 49%)` | `oklch(0.944 0.019 273 / 36%)` | Unchecked checkbox edge, switch off: 3:1 against a card in both themes (Joe, 15 November) |
| `--ring` | = `--primary` | = `--primary` | Focus |
| `--ring-soft` † | `--ring` at 18% | `--ring` at 20% | The 3px focus halo, by keyboard, on buttons, rows and toggles (a field's focus is its 1px edge in `--ring`) |
| `--sidebar` | `oklch(1 0 0 / 50%)` | `oklch(0.179 0.015 272 / 70%)` | The drawer, frosted with `--backdrop` |
| `--sidebar-foreground` | `oklch(0.427 0.027 273)` | `oklch(0.823 0.018 273)` | Drawer text |
| `--sidebar-accent` | `oklch(1 0 0 / 80%)` | `oklch(1 0 0 / 12%)` | Current page in the drawer: a glass pill |
| `--sidebar-accent-foreground` | = `--foreground` | = `--foreground` | |
| `--overlay` † | `oklch(0.202 0.025 270 / 26%)` | `oklch(0.097 0.013 265 / 60%)` | Behind dialogs and sheets, with a 2px blur |
| `--switch-thumb` † | `oklch(1 0 0)` | `oklch(0.98 0 0)` | The Slider's thumb, and the Switch's while off; on, the Switch's thumb is `--primary-foreground` |
| `--scroll-thumb` † | `oklch(0.252 0.037 272 / 22%)` | `oklch(1 0 0 / 22%)` | The ScrollArea's thumb |

## Colour: glass

What floats over the page — the drawer, buttons that aren't primary,
Search, Chat, the selected toggle, menus, popovers, dialogs and toasts —
is glass: a white fill, `--shadow-glass`'s rim, and the page blurred behind
it. Cards are translucent but not blurred, so a long page scrolls smoothly.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--glass` † | `oklch(1 0 0 / 94%)` | `oklch(1 0 0 / 14%)` | An outline button's fill (Chat, Search, the menu button), a pressed toggle item |
| `--backdrop` † | `blur(40px) saturate(180%)` | same | The `backdrop-filter` behind what floats: popovers, dialogs, the drawer, toasts, a Note's pin over its photo |
| `--backdrop-control` † | = `--backdrop` | same | The `backdrop-filter` behind a glass control in the page: buttons, chips, steppers. `none` on a touch screen (`pointer: coarse`), where nothing passes behind them and the blur made each frame of a scroll three times the work (23 December); a badge or heart on a photo drops its blur there too |

## Colour: the page's wash

A soft light of colour at the top of the page area, fading by 420px
([patterns](patterns.md#the-page)): neutral slate on Home, Search and
Settings, the page's Type colour on a page about one Type family, and the
colour of a page in a colour of its own (a shop, Settings →
Wardrobe), wherever it is.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--wash` † | `oklch(0.803 0.035 264)` | `oklch(0.343 0.052 266)` | The neutral wash; on a coloured page it becomes `--t-*` |
| `--wash-strength` † | `32%` | `42%` | How strong the neutral wash is |
| `--wash-type-strength` † | `20%` | `13%` | How strong a Type colour's wash is |

## Colour: meaning

Never replaced by a Type colour.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--destructive` | `oklch(0.529 0.209 29)` | `oklch(0.687 0.202 27)` | Delete, overdue, errors: as text it reaches 4.5:1 on the page, a card and its own tint in each theme (Joe, 15 November) |
| `--destructive-foreground` | `oklch(1 0 0)` | `oklch(0.16 0.015 272)` | |
| `--success` † | `oklch(0.492 0.152 154)` | `oklch(0.793 0.18 154)` | Saved, synced, Complete; as text, as `--destructive` |
| `--warning` † | `oklch(0.519 0.134 66)` | `oklch(0.84 0.155 80)` | Needs seeing to, not wrong: out of stock (Joe, 21 October) |
| `--readiness-low` † | `oklch(0.57 0.19 27)` | same | The red end of the readiness scale: the red Joe chose it on (3 November), kept when `--destructive` changed for text's sake |
| `--readiness-high` † | `oklch(0.6 0.12 155)` | same | Its green end, likewise |
| `--readiness-mid` | `oklch(0.82 0.17 80)` | = `--warning` | The amber of the readiness scale, between `--readiness-low` and `--readiness-high`. Light mode's `--warning` is dark for text's sake, and mixed towards green it reads olive; this one is as bright as dark mode's (Joe, 3 November) |

## Colour: the body map

The figure the readiness colours sit on: a neutral slate, not a Type
colour ([ADR-0060](../20-architecture/adr/0060-body-map-rendered.md),
Proposed; Joe, 3 November: dark's tone 35 chosen, light's suggested).

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--body-map-body` | `oklch(0.52 0.018 262)` | `oklch(0.35 0.018 262)` | The BodyMap's body: head, hands, feet, the gaps, and muscles in no group |
| `--body-map-seam` | `oklch(0.16 0.01 262 / 55%)` | same | The BodyMap's seams between groups |

## Colour: weather

A day's weather on the Wardrobe's Week (WRD-025) and Home (TDY-008),
its sky drawn filled and in colour, as a weather forecast has it, so it
reads at a glance (Joe, 20 November and 11 December): the one other
exception to colour meaning Type, beside a garment's Swatch
([ADR-0043](../20-architecture/adr/0043-colour-by-type.md)). Its
temperatures stay the text's colours.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--weather-sun` | `oklch(0.79 0.165 80)` | `oklch(0.85 0.15 85)` | The sun, and lightning |
| `--weather-rain` | `oklch(0.55 0.14 245)` | `oklch(0.74 0.12 240)` | Drizzle and rain, and the chance of rain |
| `--weather-snow` | `oklch(0.6 0.07 225)` | `oklch(0.86 0.05 225)` | Snow |
| `--weather-cloud` | `oklch(0.8 0.015 262)` | `oklch(0.9 0.008 264)` | A cloud, and fog |

## Colour: Types

*([ADR-0043](../20-architecture/adr/0043-colour-by-type.md), Provisionally
agreed; the colours agreed with Joe on 11 October 2026, made brighter for
the Deep look on 9 December, [ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md).)*
Related Types share a colour; Account's (Finance) is chosen in Stage 9, and
until then Finance is neutral. Home, Search and Settings are neutral.

| Token | Light | Dark | Types · pages |
|---|---|---|---|
| `--t-blue` † | `oklch(0.569 0.202 260)` | `oklch(0.691 0.165 255)` | Task, Event · Tasks |
| `--t-yellow` † | `oklch(0.695 0.142 86)` | `oklch(0.891 0.159 93)` | Note · Notes |
| `--t-coral` † | `oklch(0.651 0.193 30)` | `oklch(0.731 0.166 30)` | Exercise, Workout template, Workout, Cardio activity · Gym, Cardio |
| `--t-green` † | `oklch(0.622 0.152 154)` | `oklch(0.793 0.18 154)` | Recipe, Variation, Meal, Shopping list, the Pantry · Recipes |
| `--t-orange` † | `oklch(0.687 0.167 57)` | `oklch(0.795 0.157 66)` | Garment, Outfit, Outfit worn · Wardrobe |
| `--t-purple` † | `oklch(0.556 0.209 292)` | `oklch(0.73 0.166 300)` | Goal · Goals |

Each colour also has a **text** value — the colour as text or an icon on the
page, darker in light mode so it reaches 4.5:1 on the page, a card and its
own tint, where a selected tab and a badge put it (Joe, 15 November) — and
a **foreground**, for text on the colour (a primary button, a ticked
checkbox): white or near-black, whichever reads.

| Token | Light | Dark |
|---|---|---|
| `--t-blue-text` † | `oklch(0.517 0.202 260)` | `oklch(0.691 0.165 255)` |
| `--t-yellow-text` † | `oklch(0.523 0.142 86)` | `oklch(0.891 0.159 93)` |
| `--t-coral-text` † | `oklch(0.535 0.193 30)` | `oklch(0.731 0.166 30)` |
| `--t-green-text` † | `oklch(0.492 0.152 154)` | `oklch(0.793 0.18 154)` |
| `--t-orange-text` † | `oklch(0.531 0.167 57)` | `oklch(0.795 0.157 66)` |
| `--t-purple-text` † | `oklch(0.53 0.209 292)` | `oklch(0.73 0.166 300)` |
| `--t-blue-foreground` † | `oklch(1 0 0)` | `oklch(0.16 0.015 272)` |
| `--t-yellow-foreground` † | `oklch(0.16 0.015 272)` | same |
| `--t-coral-foreground` † | `oklch(0.16 0.015 272)` | same |
| `--t-green-foreground` † | `oklch(0.16 0.015 272)` | same |
| `--t-orange-foreground` † | `oklch(0.16 0.015 272)` | same |
| `--t-purple-foreground` † | `oklch(1 0 0)` | `oklch(0.16 0.015 272)` |
| `--tile-mix` † | `14%` | `22%` |

`--tile-mix` is the strength of a Type's tint: tiles, badges, the selected tab.

Anything marked with `data-colour` — a `TypeScope`, a `TypeTile`, a coloured
Checkbox — sets three variables that components read, never a `--t-*` token
directly:

| Variable | Is | Used for |
|---|---|---|
| `--tc` † | the Type's colour | Tile tints, dots, primary fills |
| `--tc-text` † | its text value | Icons in tiles and the drawer, selected tab text, pressed Toggles |
| `--tc-foreground` † | its foreground | Text on a primary fill |

and, inside it, these, which components use for their selected and pressed
states:

| Token | Neutral (no `data-colour`) | Inside a colour | Used for |
|---|---|---|---|
| `--selected` † | = `--accent` | `--tc` at `--tile-mix` | Selected tab |
| `--selected-foreground` † | = `--foreground` | = `--tc-text` | Its text |
| `--pressed-foreground` † | = `--foreground` | = `--tc-text` | A pressed Toggle's icon |

`--primary`, `--primary-foreground` and `--ring` become `--tc`,
`--tc-foreground` and `--tc` there too.

### Adding a colour

A new family of Types gets a colour only if it belongs with none of these
([ADR-0043](../20-architecture/adr/0043-colour-by-type.md)): one hue at least
30° from the others, checked against both backgrounds, with its text and
foreground values worked out the same way, then added here.

## Type

One family: **Inter** (Inter Variable; Joe, 9 December, replacing Plus
Jakarta Sans), in four weights — 400, 600, 700 and 750 (Joe, 15 November:
550 and 650 went) — with **Geist Mono** (500) only for
keyboard shortcuts and code. Numbers that line up use tabular figures.

| Token | Size / line height | Weight | Tracking | Used for |
|---|---|---|---|---|
| `text-clock` | 56px / 1 | 750 | −0.03em | The time on the Alarm screen (Stage 7) |
| `text-display` | 34px / 1.1 | 750 | −0.03em | One figure a page leads with: the Gym's overall readiness (Joe, 31 October) |
| `text-h1` | 32px / 1.1 | 750 | −0.028em | Page title (28px / 1.15 on a phone) |
| `text-h2` | 17px / 1.3 | 700 | −0.015em | Card and section titles, dialog titles |
| `text-day` | 20px | 750 | −0.02em | Day numbers on a week's days; an Item's title in its Dialog |
| `text-base` | 15px / 1.45 | 400; 600 for titles | −0.006em | Body, row titles, buttons |
| `text-sm` | 13px | 400–700 | 0 | Meta, small buttons, section labels (700) |
| `text-xs` | 12px | 400–700 | 0 | Badges, counts, help text, captions |
| `text-2xs` | 11px | 600–700 | 0 | The smallest: uppercase day and slot names, an Avatar's initials, a chart's ticks, a small ring's number |
| `text-kbd` | 10.5px Geist Mono | 500 | 0 | Keyboard shortcuts |

## Spacing

Tailwind's 4px-based scale, using only these steps: **2, 4, 6, 8, 10, 12, 14,
16, 18, 20, 24, 30, 32, 36 px**.

| Where | Value |
|---|---|
| Page padding (sides) | 36px desktop, 20px phone |
| Reading width (`max-w-reading`) | 696px: a column of rows or Cards, on every page that has one (Joe, 15 November) |
| Breakpoint | 768px, the only one between a phone's layout and a computer's: Tailwind's `sm` is set to it, so `sm:` and `md:` are the same width |
| Page header | 30px top, 18px bottom; 12px top, 20px bottom on a phone |
| Top bar (phone) | 64px high, below the notch, with no fill of its own: the menu button a 44px glass circle with a 22px icon on the left, its hit area by touch the bar's corner (94 × 64px); Chat a 44px glass pill on the right (Search is in the drawer); 10px from each edge |
| Gap between sections | 20px |
| Gap between list rows | 6px |
| Card padding | 20px |
| Row padding | 10px × 14px |
| Inside a control, between icon and label | 8px (6px small) |

## Radius

| Token | Value | Used for |
|---|---|---|
| `--radius-xs` | 6px | Checkbox, kbd |
| `--radius-sm` | 8px | Small tile (24px), menu item, tooltip, skeleton |
| `--radius-md` | 10px | Tile (32px) |
| `--radius` | 12px | Inputs, selects, textareas, a week's cards |
| `--radius-row` | 14px | List rows, the large tile |
| `--radius-lg` | 22px | Cards, popovers, menus, a week's day columns |
| `--radius-xl` | 26px | Dialogs, sheets, the drawer on a computer |
| `--radius-full` | 999px | Buttons, toggle groups and their items, drawer items, the floating button, an Item's checkbox, badges, tabs, chips, switch, avatar, progress |

As Tailwind classes: `rounded-xs`, `rounded-sm`, `rounded-md`,
`rounded-control` (`--radius`), `rounded-row`, `rounded-lg`, `rounded-xl`,
`rounded-full`.

A shape inside another is rounded to the outer radius minus the gap between
them; inside a pill, a pill.

## Shadow and edge

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--shadow-card` | `0 0 0 1px var(--hairline), inset 0 1px 0 oklch(1 0 0 / 90%), 0 16px 40px -18px oklch(0.329 0.072 271 / 18%)` | `0 0 0 1px var(--hairline), inset 0 1px 0 oklch(1 0 0 / 7%), 0 24px 60px -24px oklch(0 0 0 / 80%)` | Cards, rows, chips, Plan cards, the drawer on a computer |
| `--shadow-pop` | `0 0 0 0.5px oklch(0.244 0.059 268 / 8%), 0 28px 70px -18px oklch(0.244 0.059 268 / 32%)` | `0 0 0 1px oklch(1 0 0 / 9%), inset 0 1px 0 oklch(1 0 0 / 8%), 0 28px 70px -16px oklch(0 0 0 / 80%)` | Menus, popovers, toasts |
| `--shadow-dialog` | `0 0 0 0.5px oklch(0.244 0.059 268 / 8%), 0 40px 90px -24px oklch(0.244 0.059 268 / 38%)` | `0 0 0 1px oklch(1 0 0 / 9%), inset 0 1px 0 oklch(1 0 0 / 8%), 0 40px 90px -24px oklch(0 0 0 / 85%)` | Dialogs, sheets |
| `--shadow-button` | `inset 0 1px 0 oklch(1 0 0 / 25%), 0 8px 20px -10px color-mix(in oklch, var(--primary) 60%, transparent)` | same | Primary buttons and the floating button: a glow of their own colour |
| `--shadow-glass` † | `inset 0 1px 0 oklch(1 0 0), 0 0 0 0.5px oklch(0.244 0.059 268 / 10%), 0 1px 2px oklch(0.244 0.059 268 / 8%), 0 10px 24px -10px oklch(0.244 0.059 268 / 32%)` | `inset 0 1px 0 oklch(1 0 0 / 20%), inset 0 0 0 1px oklch(1 0 0 / 10%), 0 10px 24px -10px oklch(0 0 0 / 80%)` | Glass: outline buttons, a pressed toggle item, the current page in the drawer |
| `--shadow-thumb` † | `0 1px 3px oklch(0 0 0 / 30%)` | same | The Switch's and Slider's thumb |

No borders on surfaces: edges come from `--shadow-card`'s hairline and `--shadow-glass`'s rim.

## Sizes

| Token | Value | Used for |
|---|---|---|
| `--h` | 40px | Buttons, inputs, selects |
| `--h-sm` | 32px | Small buttons, tabs, chips, inputs in tables |
| Drawer item | 38px; 44px on a phone | |
| Menu item | 36px | |
| List row | min 56px | |
| Tile | 32px (icon 16px); small 24px (icon 14px); large 48px (icon 22px, `--radius-row`), for an empty page | |
| Checkbox | 18px; an Item's (with a Type colour) a 22px ring; its hit area 34px, 44px by touch | |
| Switch | 38 × 22px; by touch its hit area is 44px high | |
| Badge | 22px high | |
| Avatar | 30px | |
| Drawer | 240px wide: floating 12px in from the window's top, left and bottom on a computer; a Sheet attached to the left edge on a phone (Joe, 11 December) | |
| Floating button (phone) | 56px round, 22px icon; 20px from the right, 28px from the bottom | |
| ScrollArea thumb | 6px wide, 2px from the edge | |
| Icon | 16px, stroke 1.75; 12px and 14px small; 22px large | |
| Widget (Stage 7) | Android's grid: 4 × 3 cells to start (about 358 × 260dp on a 390dp phone), resizable to 4 × 2, 4 × 4 and 2 × 2 at least; its corners the launcher's own (`--radius-xl` where the launcher sets none); 14px padding at the top and sides (12px at 2 × 2). Redesigned with Home (12 December): rows at least 48px with a 32px lead, their titles 14px (the canvas's, a step under `text-base`), the words 2px in from a next row's tint, a Task's ring 20px, the done tick 17px; the WeatherIcon 30px; "+" 36px (32px at 2 × 2); the "In 50 min" pill 22px high; the fade over the list's foot 26px | The Today widget (TodayWidget) |

## Motion

Motion is quick and springy, never in the way: what is pressed gives a
little, what appears rises or pops, what is chosen slides
([ADR-0070](../20-architecture/adr/0070-visual-direction-deep.md)).

| Token | Value | Used for |
|---|---|---|
| `--duration` | 150ms | Colour, shadow and transform changes |
| `--duration-press` | 120ms | A button, Toggle or the floating button pressed: it shrinks to 97% (a Toggle and the floating button 92–94%) |
| `--duration-pop` | 240ms | A tick popping into a checkbox, a pressed Toggle's icon, the Switch's thumb, a Tab's sliding indicator |
| `--duration-dialog` | 200ms | A dialog, menu or popover opening: it fades and grows from 96% |
| `--duration-page` | 220ms | A page opening: its title and Cards rise 8px and fade in; a Tab's panel fades in |
| `--stagger` | 30ms | The gap between one Card rising and the next, up to the sixth |
| `--duration-sheet` | 300ms | A Sheet sliding in and out, and its overlay |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Every transition by default: fast, then settling |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | What pops into place (a tick, the Switch's thumb): overshoots a little. Never a Tab's pill, which eases out (Joe, 9 December) |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | A Sheet's slide: fast, then settling |
| Skeleton sheen | 1.6s linear, repeating | Loading: a soft light passing across |

Only a page's title, its Cards and its Tab panels move as it opens — never a
box that holds the floating button, which a moving parent would carry.

With `prefers-reduced-motion`, transitions and animations are off.
