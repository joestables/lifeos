import type * as React from 'react'
import { GlassIcons } from '@/components/ui/button'
import { useBack } from '@/hooks/use-back'
import { BackLink } from './BackLink'
import type { TypeColour } from './colours'
import { TypeScope } from './TypeScope'

/**
 * An Item on a page of its own (a Note on a phone): back to where you were,
 * the Item's actions on the right, glass circles as a PageHeader's, then
 * its title and the rest.
 */
export function ItemPage({
  colour,
  back,
  actions,
  title,
  titleField,
  children,
}: {
  colour: Exclude<TypeColour, 'none'>
  back: { label: string; onClick: () => void }
  actions?: React.ReactNode
  title: React.ReactNode
  /** The title, editable in place (a Note's); `title` stays the page's heading. */
  titleField?: React.ReactNode
  children?: React.ReactNode
}) {
  // Where the browser's Back goes, named for that page (useBack).
  const backTo = useBack(back)!
  return (
    <TypeScope colour={colour} className="flex flex-col gap-3.5 px-5 pt-1 pb-6 sm:px-9 sm:pt-4">
      <div className="flex items-center gap-2">
        <BackLink label={backTo.label} onClick={backTo.onClick} />
        <div className="flex-1" />
        <GlassIcons.Provider value="icon">{actions}</GlassIcons.Provider>
      </div>
      <h1
        data-slot="page-title"
        className={
          titleField
            ? 'sr-only'
            : 'text-[22px] leading-[1.2] font-[750] tracking-[-0.025em] sm:text-h1'
        }
      >
        {title}
      </h1>
      {titleField}
      {children}
    </TypeScope>
  )
}
