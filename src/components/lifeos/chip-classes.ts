/**
 * A pill to choose (LabelChips, ChoiceChips, AddChip, FilterChip): the
 * frosted glass of a button, its words in the foreground and its icon
 * muted, so it reads as something to press (Joe, 11 December); chosen, the
 * page's Type tint (`--selected`). Height and padding are the chip's own.
 */
export const chipClasses =
  'inline-flex shrink-0 items-center rounded-full bg-glass text-sm font-medium whitespace-nowrap text-foreground shadow-glass [backdrop-filter:var(--backdrop-control)] transition-[background-color,box-shadow,color] outline-none not-data-pressed:hover:bg-[color-mix(in_oklch,var(--glass)_80%,var(--foreground)_6%)] focus-visible:ring-3 focus-visible:ring-ring-soft [&_svg]:size-3.5 [&_svg]:text-muted-foreground data-pressed:bg-selected data-pressed:text-selected-foreground data-pressed:[&_svg]:text-current'
