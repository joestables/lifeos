/** Shared by DropdownMenu, Popover and Select (components.md: "as DropdownMenu"). */
export const popupClasses =
  'z-50 max-h-(--available-height) origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-pop [backdrop-filter:var(--backdrop)] outline-none duration-(--duration-dialog) data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95'

/** A row of a menu: a pill, concentric with the menu's corners. */
export const menuItemClasses =
  'relative flex h-9 items-center gap-2.5 rounded-full px-3 text-base outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4 [&_svg]:text-muted-foreground'

export const menuLabelClasses = 'px-3 pt-1.5 pb-1 text-xs font-semibold text-muted-foreground'

/** A row of a list drawn as a menu without one (a picker's results): as a menu's row, on hover and focus. */
export const menuRowClasses =
  'flex h-9 items-center gap-2.5 rounded-full px-3 text-left text-base outline-none hover:bg-accent focus-visible:bg-accent has-focus-visible:bg-accent [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground'
