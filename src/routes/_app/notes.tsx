import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ChevronDownIcon, SearchXIcon, StickyNoteIcon, TagIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  EmptyState,
  NoteCard,
  NoteGrid,
  PageAction,
  PageHeader,
  SortMenu,
  TypeScope,
  type SortOption,
} from '@/components/lifeos'
import { loadNoteEditor } from '@/components/lifeos/note/load'
import { SearchField } from '@/components/lifeos/SearchField'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useNewNote, useOpenItem } from '@/app/item-navigation'
import { useLabelFilter, validateLabels, type LabelsSearch } from '@/app/label-filter'
import { queue, setMark, useItems, useLabels, useMarks, usePhotoUrls, type Item } from '@/data'
import { itemTitle } from '@/lib/item-types'
import { loadAhead } from '@/lib/load-ahead'
import { photoIds, photoPath } from '@/lib/note-body'
import { searchItems } from '@/lib/search'
import { directed, type SortDirection } from '@/lib/sort'
import { cn } from '@/lib/utils'

type Sort = 'edited' | 'created' | 'title'

const SORTS: readonly SortOption<Sort>[] = [
  { value: 'edited', label: 'Edited', initial: 'desc' },
  { value: 'created', label: 'Created', initial: 'desc' },
  { value: 'title', label: 'Title', initial: 'asc' },
]

const COMPARE: Record<Sort, (a: Item, b: Item) => number> = {
  edited: (a, b) => b.updated_at.localeCompare(a.updated_at),
  created: (a, b) => b.created_at.localeCompare(a.created_at),
  title: (a, b) => itemTitle(a).localeCompare(itemTitle(b), undefined, { sensitivity: 'base' }),
}

type NotesSearch = LabelsSearch & { sort?: Exclude<Sort, 'edited'>; dir?: SortDirection }

/**
 * My Notes, one page of them (views/notes.md): searched, narrowed to the
 * Labels I tick and sorted, the pinned ones first.
 */
export const Route = createFileRoute('/_app/notes')({
  validateSearch: (search: Record<string, unknown>): NotesSearch => ({
    ...validateLabels(search),
    ...(search.sort === 'created' || search.sort === 'title' ? { sort: search.sort } : {}),
    ...(search.dir === 'asc' || search.dir === 'desc' ? { dir: search.dir } : {}),
  }),
  component: Notes,
})

const NO_LABELS: string[] = []

function Notes() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const filter = useLabelFilter(search.labels)
  const open = useOpenItem()
  const newNote = useNewNote()
  const { items, isLoading } = useItems(queue)
  const marks = useMarks(queue)
  const { labels, itemLabels } = useLabels(queue)
  const [query, setQuery] = useState('')

  // The editor, ready for the first Note opened (ADR-0046).
  useEffect(() => void loadAhead(loadNoteEditor), [])

  const sort: Sort = search.sort ?? 'edited'
  const initial = SORTS.find((s) => s.value === sort)!.initial
  const dir: SortDirection = search.dir ?? initial
  const changeSort = (next: Sort, nextDir: SortDirection) =>
    void navigate({
      to: '.',
      search: (prev) => ({
        ...prev,
        sort: next === 'edited' ? undefined : next,
        dir: nextDir === SORTS.find((s) => s.value === next)!.initial ? undefined : nextDir,
      }),
      replace: true,
    })

  const notes = useMemo(() => items.filter((i) => i.type === 'note'), [items])
  const labelsOf = useMemo(() => {
    const names = new Map(labels.map((l) => [l.id, l.name]))
    const of = new Map<string, string[]>()
    for (const r of itemLabels) {
      const name = names.get(r.label_id)
      if (name === undefined) continue
      of.set(r.item_id, [...(of.get(r.item_id) ?? []), name])
    }
    for (const list of of.values()) list.sort((a, b) => a.localeCompare(b))
    return of
  }, [labels, itemLabels])

  const found = useMemo(
    () =>
      query.trim()
        ? new Set(searchItems(notes, (id) => labelsOf.get(id) ?? [], query, Infinity))
        : undefined,
    [notes, labelsOf, query],
  )
  const compare = directed(COMPARE[sort], initial, dir)
  const shown = notes
    .filter((n) => filter.shows(n.id) && (!found || found.has(n)))
    .sort((a, b) => Number(marks.has(b.id)) - Number(marks.has(a.id)) || compare(a, b))

  // Each card's first photo (NTE-012 4).
  const firstPhoto = new Map<string, string>()
  for (const n of shown) {
    const [id] = photoIds(n.body)
    if (id) firstPhoto.set(n.id, photoPath(n.id, id))
  }
  const photoUrls = usePhotoUrls([...firstPhoto.values()], 'small')

  const action = { label: 'New note', onClick: newNote }
  const chosen = filter.chosen.size

  return (
    <TypeScope colour="yellow">
      <PageHeader title="Notes" action={action} />
      <div className="flex flex-col gap-5 px-5 pb-28 sm:px-9 sm:pb-8">
        <div className="flex items-center gap-2">
          <SearchField label="Search notes" value={query} onChange={setQuery} />
          {filter.labels.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={chosen ? `Labels, ${chosen} ticked` : 'Labels'}
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'relative cursor-pointer gap-1 pr-2.5 [&_svg]:text-muted-foreground [&_svg:not([class*=size-])]:size-3.5',
                )}
              >
                <TagIcon />
                <span className="max-sm:hidden">Labels</span>
                <ChevronDownIcon />
                {chosen > 0 && <Badge className="absolute -top-2 -right-2">{chosen}</Badge>}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Labels</DropdownMenuLabel>
                  {filter.labels.map((l) => (
                    <DropdownMenuCheckboxItem
                      key={l.id}
                      checked={filter.chosen.has(l.id)}
                      closeOnClick={false}
                      onCheckedChange={(on) =>
                        filter.choose(
                          on
                            ? [...filter.chosen, l.id]
                            : [...filter.chosen].filter((id) => id !== l.id),
                        )
                      }
                    >
                      {l.name}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
                {chosen > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => filter.choose([])}>Clear</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <SortMenu<Sort> options={SORTS} value={sort} direction={dir} onChange={changeSort} />
          <PageAction label={action.label} onClick={action.onClick} />
        </div>
        {!isLoading && notes.length === 0 && (
          <EmptyState icon={StickyNoteIcon} title="No notes yet" action={action} />
        )}
        {notes.length > 0 &&
          shown.length === 0 &&
          (found ? (
            <EmptyState icon={SearchXIcon} title="No notes match" />
          ) : (
            <EmptyState icon={TagIcon} title={filter.nothing('notes')} />
          ))}
        {shown.length > 0 && (
          <NoteGrid>
            {shown.map((n) => {
              const photo = firstPhoto.get(n.id)
              return (
                <NoteCard
                  key={n.id}
                  title={itemTitle(n)}
                  body={n.body}
                  photo={photo ? (photoUrls.get(photo) ?? '') : undefined}
                  labels={labelsOf.get(n.id) ?? NO_LABELS}
                  pinned={marks.has(n.id)}
                  onPin={(on) => setMark(n.id, on)}
                  onOpen={() => open(n)}
                />
              )
            })}
          </NoteGrid>
        )}
      </div>
    </TypeScope>
  )
}
