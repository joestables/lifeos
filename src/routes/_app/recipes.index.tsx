import type { ImportAnswer } from '@lifeos/food'
import { createFileRoute, useLocation, useNavigate, useRouter } from '@tanstack/react-router'
import {
  ArchiveIcon,
  ChefHatIcon,
  LinkIcon,
  ListChecksIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  StickyNoteIcon,
  Trash2Icon,
} from 'lucide-react'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from 'react'
import {
  type CardSize,
  EmptyState,
  FilterDialog,
  type FilterGroup,
  FilterLayout,
  FilterPanel,
  FilterSection,
  ItemList,
  ItemRow,
  PageAction,
  PageHeader,
  RecipeCard,
  RecipeGrid,
  SectionLabel,
  SelectionBar,
  SortMenu,
  TabsRow,
  TypeScope,
  TypeTile,
} from '@/components/lifeos'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/components/ui/sonner'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useLibraryView } from '@/app/library-view'
import { ImportDialog } from '@/app/import-dialog'
import { AI_REFUSALS } from '@/app/ai-words'
import { setPendingImport, type PendingImport } from '@/app/import-store'
import { NewIdeaDialog } from '@/app/new-idea'
import { NewRecipeMenu } from '@/app/new-recipe-menu'
import { IdeaDialog } from '@/app/idea-dialog'
import { archiveRecipes, deleteRecipes } from '@/app/recipe-actions'
import { HeadingDialog } from '@/app/recipe-heading'
import { SearchField } from '@/app/search-field'
import {
  queue,
  setMark,
  useFood,
  useFoodSpaces,
  usePhotoUrls,
  useSettings,
  useSmallCopies,
} from '@/data'
import { WeekTab } from '@/app/meal-week'
import { NewShopDialog } from '@/app/new-shop'
import { PantryTab, PendingTab } from '@/app/pantry-tab'
import { ShopTab } from '@/app/shopping-tabs'
import { todayIn } from '@lifeos/recurrence'
import type { RecipeView } from '@/data/food-hooks'
import { capturedWhen } from '@/lib/dates'
import { sharedLink } from '@/lib/share'
import {
  FILTERS,
  IDEA_SORTS,
  GROUPINGS,
  MINE,
  SORTS,
  filterValues,
  groupRecipes,
  ideaRecipes,
  inLibrary,
  libraryRecipes,
  sourceHost,
  type Grouping,
  type IdeaSort,
  type Sort,
  type StateFilter,
} from '@/lib/recipes'
import { useLongPress } from '@/hooks/use-long-press'
import { MoreMenu } from '@/app/more-menu'

type Tab = 'recipes' | 'ideas' | 'week' | 'pantry' | 'shop'
const OTHER_TABS = ['ideas', 'week', 'pantry', 'shop'] as const

/**
 * Recipes (patterns.md#recipes, ADR-0069): the library and the Ideas list
 * (RCP-001, RCP-002, RCP-004), the Meal plan's week (MPL-001–006), the
 * Pantry (PAN-001–004; its Pending a page) and the food shops (SHP-001).
 */
export const Route = createFileRoute('/_app/recipes/')({
  validateSearch: (
    s: Record<string, unknown>,
  ): {
    tab?: Exclude<Tab, 'recipes'>
    idea?: string
    share?: string
    name?: string
    view?: 'pending'
    day?: string
  } => ({
    ...(OTHER_TABS.includes(s.tab as (typeof OTHER_TABS)[number])
      ? { tab: s.tab as (typeof OTHER_TABS)[number] }
      : {}),
    // The Pantry's Pending, a page of its own (PAN-004 2).
    ...(s.tab === 'pantry' && s.view === 'pending' ? { view: 'pending' as const } : {}),
    // The week's day, kept while another tab is open (MPL-001).
    ...(typeof s.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.day) ? { day: s.day } : {}),
    // An Idea open in its popup (RCP-002, Joe, 20 October).
    ...(typeof s.idea === 'string' ? { idea: s.idea } : {}),
    // A link from the iOS Shortcut, to New idea filled in (RCP-003 4).
    ...(typeof s.share === 'string' ? { share: s.share } : {}),
    ...(typeof s.name === 'string' ? { name: s.name } : {}),
  }),
  component: Recipes,
})

function Recipes() {
  const search = Route.useSearch()
  const tab: Tab = search.tab ?? 'recipes'
  const navigate = useNavigate()
  const router = useRouter()
  const location = useLocation()
  const food = useFood(queue)
  const [making, setMaking] = useState<'recipe' | 'idea' | 'entry' | 'shop' | null>(null)
  const settings = useSettings(queue)
  const today = todayIn(settings.timezone)
  // By id, so it opens on the Idea as just kept, not as it was.
  const [draftingId, setDraftingId] = useState<string | null>(null)
  const drafting = draftingId ? food.byId.get(draftingId) : undefined
  // While choosing several, the actions are the selection's: no Fab.
  const [choosing, setChoosing] = useState(false)
  const open = (id: string, search: { edit?: 'variation' } = {}) =>
    void navigate({ to: '/recipes/$id', params: { id }, search })
  /** A Recipe's page, then its Variation to fill, so Done lands on the page. */
  const openToFill = (id: string) =>
    void navigate({ to: '/recipes/$id', params: { id } }).then(() =>
      open(id, { edit: 'variation' }),
    )
  const idea = search.idea ? food.byId.get(search.idea) : undefined
  const openIdea = (id: string) =>
    void navigate({ to: '.', search: { tab: 'ideas', idea: id }, state: { itemOpened: true } })
  const closeIdea = () =>
    location.state.itemOpened
      ? router.history.back()
      : void navigate({ to: '.', search: { tab: 'ideas' }, replace: true })

  const newRecipe = () => setMaking('recipe')
  const newIdea = () => setMaking('idea')
  // Import, or an Idea imported from its link (RCP-014).
  const [importing, setImporting] = useState<{
    idea?: RecipeView
    choice?: { link: string; answer: Extract<ImportAnswer, { ok: true }> }
  } | null>(null)
  const checkImport = (pending: PendingImport) => {
    setPendingImport(pending)
    setImporting(null)
    void navigate({ to: '/recipes/import' })
  }
  /**
   * Closed while it works: it goes on, and says when it's read (RCP-014 1,
   * Joe, 26 October), as a Variation's import does.
   */
  const continueImport = (work: Promise<ImportAnswer>, link: string, idea?: RecipeView) =>
    void work.then(
      (answer) => {
        if (!answer.ok) return void toast(AI_REFUSALS[answer.reason])
        if (answer.recipes.length > 1)
          return void toast(`Imported ${answer.recipes.length} recipes`, {
            action: {
              label: 'Choose',
              onClick: () => setImporting({ idea, choice: { link, answer } }),
            },
          })
        const recipe = answer.recipes[0]!
        toast(`Imported "${recipe.name}"`, {
          action: {
            label: 'Check it',
            onClick: () =>
              checkImport({
                recipe,
                link,
                photo: answer.photo,
                ...(idea ? { idea: idea.item.id } : {}),
              }),
          },
          duration: 60_000,
        })
      },
      () => toast(AI_REFUSALS.failed),
    )
  const menu = (fab: boolean) => (
    <NewRecipeMenu
      fab={fab}
      onRecipe={newRecipe}
      onIdea={newIdea}
      onImport={() => setImporting({})}
    />
  )

  // The Pantry's Pending (PAN-004 2): a page of its own, back to the Pantry.
  const pantryView = (view?: 'pending') =>
    void navigate({ to: '.', search: (prev) => ({ ...prev, view }) })
  if (tab === 'pantry' && search.view === 'pending')
    return (
      <TypeScope colour="green">
        <PageHeader title="Pending" back={{ label: 'Pantry', onClick: () => pantryView() }} />
        <div className="flex flex-col gap-4 px-5 pb-28 sm:px-9 sm:pb-8">
          <PendingTab />
        </div>
      </TypeScope>
    )

  const library = tab === 'recipes' || tab === 'ideas'
  // Each tab's main action: none on the week (patterns.md#recipes).
  const action =
    tab === 'pantry'
      ? { label: 'New entry', onClick: () => setMaking('entry') }
      : tab === 'shop'
        ? { label: 'New shop', onClick: () => setMaking('shop') }
        : undefined

  return (
    <TypeScope colour="green">
      <PageHeader title="Recipes" action={action} />
      {library && !choosing && menu(true)}
      {making === 'shop' && <NewShopDialog onClose={() => setMaking(null)} />}
      {importing && (
        <ImportDialog
          food={food}
          idea={importing.idea}
          choice={importing.choice}
          onClose={() => setImporting(null)}
          onContinue={(work, link) => continueImport(work, link, importing.idea)}
          onChecked={checkImport}
          onOpen={(r) => {
            setImporting(null)
            if (r.state === 'idea') openIdea(r.item.id)
            else open(r.item.id)
          }}
        />
      )}
      {making === 'recipe' && (
        <HeadingDialog
          food={food}
          onClose={() => setMaking(null)}
          onCreated={({ recipe }) => openToFill(recipe)}
        />
      )}
      {/* Once all is loaded: it starts from the Idea as kept. */}
      {idea && idea.state === 'idea' && !drafting && !food.isLoading && (
        <IdeaDialog
          key={idea.item.id}
          idea={idea}
          food={food}
          onClose={closeIdea}
          onMakeDraft={() => setDraftingId(idea.item.id)}
        />
      )}
      {drafting && (
        <HeadingDialog
          food={food}
          recipe={drafting}
          drafting
          onClose={() => setDraftingId(null)}
          onDrafted={() => openToFill(drafting.item.id)}
        />
      )}
      {making === 'idea' && <NewIdeaDialog food={food} onClose={() => setMaking(null)} />}
      {search.share && !food.isLoading && (
        <NewIdeaDialog
          food={food}
          link={sharedLink({ text: search.share }) ?? search.share}
          name={search.name}
          onClose={() => void navigate({ to: '.', search: { tab: 'ideas' }, replace: true })}
        />
      )}
      {/* Recipes and Ideas alike, so the search stays put between them (Joe, 20 October). */}
      <div className="flex flex-col gap-5 px-5 pb-28 sm:px-9 sm:pb-8">
        <TabsRow>
          <Tabs
            value={tab}
            onValueChange={(value: Tab) =>
              void navigate({
                to: '.',
                search: (prev) => ({
                  ...(value !== 'recipes' && { tab: value }),
                  ...(prev.day && { day: prev.day }),
                }),
                replace: true,
              })
            }
          >
            <TabsList aria-label="View">
              <TabsTrigger value="recipes">Recipes</TabsTrigger>
              <TabsTrigger value="ideas">Ideas</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="pantry">Pantry</TabsTrigger>
              <TabsTrigger value="shop">Shop</TabsTrigger>
            </TabsList>
          </Tabs>
          {library && menu(false)}
          {action && <PageAction label={action.label} onClick={action.onClick} />}
        </TabsRow>
        {tab === 'week' ? (
          <WeekTab
            day={search.day ?? today}
            today={today}
            onDay={(day) =>
              void navigate({
                to: '.',
                search: (prev) => ({ ...prev, day: day === today ? undefined : day }),
                replace: true,
              })
            }
          />
        ) : tab === 'pantry' ? (
          <PantryTab
            creating={making === 'entry'}
            onCreating={(on) => setMaking(on ? 'entry' : null)}
            onPending={() => pantryView('pending')}
          />
        ) : tab === 'shop' ? (
          <ShopTab />
        ) : tab === 'ideas' ? (
          <Ideas
            recipes={food.recipes}
            loading={food.isLoading}
            onOpen={openIdea}
            onMakeDraft={(r) => setDraftingId(r.item.id)}
            onImport={(r) => setImporting({ idea: r })}
            onChoosing={setChoosing}
          />
        ) : (
          <Library food={food} onOpen={(id) => open(id)} onChoosing={setChoosing} />
        )}
      </div>
    </TypeScope>
  )
}

function SmallSelect<T extends string>({
  value,
  options,
  label,
  fill,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  label: string
  /** Sharing the row's width (a phone). */
  fill?: boolean
  onChange: (value: T) => void
}) {
  return (
    <Select value={value} items={options} onValueChange={(v) => v !== null && onChange(v)}>
      <SelectTrigger
        size="sm"
        aria-label={label}
        className={fill ? 'min-w-0 flex-1 lg:w-auto lg:flex-none' : 'w-auto'}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Choosing several of my own (RCP-004); the page is told, to put away its Fab. */
function useChoosing(onChoosing: (on: boolean) => void) {
  const [choosing, setChoosingHere] = useState(false)
  const setChoosing = (on: boolean) => {
    setChoosingHere(on)
    onChoosing(on)
  }
  // Another tab: the page's Fab comes back.
  const told = useRef(onChoosing)
  useEffect(() => () => told.current(false), [])
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const choose = (id: string, on: boolean) =>
    setChosen((c) => {
      const next = new Set(c)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const start = (id?: string) => {
    setChoosing(true)
    setChosen(new Set(id ? [id] : []))
  }
  const done = () => {
    setChoosing(false)
    setChosen(new Set())
  }
  return { choosing, chosen, choose, start, done }
}

type CardActions = {
  open: (id: string) => void
  choose: (id: string, on: boolean) => void
  start: (id: string) => void
}

/**
 * A Recipe's card in the library, drawn again only when what it shows
 * changes: a letter typed in the search, or one heart pressed, redraws the
 * cards it changes, not a library of them.
 */
const LibraryCard = memo(function LibraryCard({
  id,
  mine,
  actions,
  ...card
}: {
  id: string
  mine: boolean
  actions: RefObject<CardActions>
} & Pick<
  ComponentProps<typeof RecipeCard>,
  'name' | 'photo' | 'cuisine' | 'draft' | 'favourite' | 'selecting' | 'selected' | 'unavailable'
>) {
  return (
    <RecipeCard
      {...card}
      onOpen={() => actions.current.open(id)}
      onFavourite={(on) => setMark(id, on)}
      onSelect={(on) => mine && actions.current.choose(id, on)}
      onLongPress={card.selecting || !mine ? undefined : () => actions.current.start(id)}
    />
  )
})

function Library({
  food,
  onOpen,
  onChoosing,
}: {
  food: ReturnType<typeof useFood>
  onOpen: (id: string) => void
  onChoosing: (on: boolean) => void
}) {
  const { view, size, change, setSearch } = useLibraryView()
  const [sheet, setSheet] = useState(false)
  const choosing = useChoosing(onChoosing)
  const all = useMemo(() => food.recipes.filter(inLibrary), [food.recipes])
  const spaces = useFoodSpaces(queue)
  // Created by, in a Household only (RCP-001 5): me, then each member.
  const shared = spaces.people.length > 1
  const names = new Map(spaces.people.map((p) => [p.id, p.name]))
  const author = shared
    ? (r: RecipeView) => (r.mine ? 'Me' : (names.get(r.item.owner_id) ?? 'Someone'))
    : undefined
  const shown = libraryRecipes(food.recipes, view, food.pantry, author)
  // A card shows a photo's small copy; the largest cards, the photo whole.
  const photos = usePhotoUrls(
    shown.map((r) => r.photo?.path),
    size === 'L' ? 'whole' : 'small',
  )
  useSmallCopies(shown.filter((r) => r.mine).map((r) => r.photo?.path))
  const values = filterValues(all, author)
  if (shared) values['Created by'] = spaces.people.map((p) => p.name)
  const groups: FilterGroup[] = FILTERS.map((name) => {
    const chosen = view.chosen[name] ?? []
    // A chosen value no Recipe has now still shows, to be taken off.
    const extra = chosen.filter((c) => !values[name].includes(c))
    return {
      name,
      values: name === 'Favourites' ? [MINE] : [...values[name], ...extra],
      chosen,
      open: name === 'Category',
    }
  }).filter((g) => g.values.length > 0 && (g.name !== 'Created by' || shared))
  const chosenCount =
    groups.reduce((n, g) => n + (g.chosen?.length ?? 0), 0) + (view.state === 'all' ? 0 : 1)
  const onChange = (group: string, chosen: string[]) =>
    change({ chosen: { ...view.chosen, [group]: chosen } })
  const reset = () => change({ chosen: {}, state: 'all' })
  const stateFilter = (
    <FilterSection title="State">
      <ToggleGroup
        aria-label="State"
        value={[view.state]}
        onValueChange={(v: string[]) => v[0] && change({ state: v[0] as StateFilter })}
        className="self-start"
      >
        <ToggleGroupItem value="all">All</ToggleGroupItem>
        <ToggleGroupItem value="draft">Draft</ToggleGroupItem>
        <ToggleGroupItem value="complete">Complete</ToggleGroupItem>
      </ToggleGroup>
    </FilterSection>
  )
  const sortAndGroup = (fill: boolean) => (
    <>
      <SortMenu<Sort>
        fill={fill}
        options={SORTS}
        value={view.sort}
        direction={view.sortDir}
        onChange={(sort, sortDir) => change({ sort, sortDir })}
      />
      <SmallSelect<Grouping>
        fill={fill}
        label="Group"
        value={view.group}
        options={GROUPINGS}
        onChange={(group) => change({ group })}
      />
    </>
  )
  const picked = shown.filter((r) => choosing.chosen.has(r.item.id))
  // What a card's presses do, as of the latest draw, without drawing the cards again.
  const actions = useRef<CardActions>({
    open: onOpen,
    choose: choosing.choose,
    start: choosing.start,
  })
  useLayoutEffect(() => {
    actions.current = { open: onOpen, choose: choosing.choose, start: choosing.start }
  })
  const act = (fn: (rs: RecipeView[]) => void) => () => {
    if (picked.length) fn(picked)
    choosing.done()
  }

  return (
    <>
      <FilterLayout
        filters={
          <FilterPanel groups={groups} active={chosenCount > 0} onChange={onChange} onReset={reset}>
            {stateFilter}
          </FilterPanel>
        }
      >
        {choosing.choosing ? (
          <SelectionBar
            count={picked.length}
            onDone={choosing.done}
            actions={[
              { label: 'Archive', icon: ArchiveIcon, onClick: act((rs) => archiveRecipes(rs)) },
              {
                label: 'Delete',
                icon: Trash2Icon,
                onClick: act((rs) => deleteRecipes(rs)),
                destructive: true,
              },
            ]}
          />
        ) : (
          <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="flex items-center gap-2 lg:contents">
              <SearchField label="Search recipes" value={view.search} onChange={setSearch} />
              <Button
                variant="outline"
                size="sm"
                className="relative lg:hidden"
                onClick={() => setSheet(true)}
              >
                <SlidersHorizontalIcon /> Filters
                {/* On its corner, so the row never moves when it comes. */}
                {chosenCount > 0 && (
                  <Badge className="absolute -top-2 -right-2">{chosenCount}</Badge>
                )}
              </Button>
            </div>
            <div className="flex items-center gap-2 lg:contents">
              {sortAndGroup(true)}
              <ToggleGroup
                aria-label="Card size"
                className="max-md:hidden"
                value={[size]}
                onValueChange={(v: string[]) => v[0] && change({ size: v[0] as CardSize })}
              >
                <ToggleGroupItem value="S">S</ToggleGroupItem>
                <ToggleGroupItem value="M">M</ToggleGroupItem>
                <ToggleGroupItem value="L">L</ToggleGroupItem>
              </ToggleGroup>
              <Button
                variant="ghost"
                size="sm"
                className="max-md:hidden"
                onClick={() => choosing.start()}
              >
                <ListChecksIcon /> Select
              </Button>
            </div>
          </div>
        )}
        {!food.isLoading && all.length === 0 && (
          <EmptyState icon={ChefHatIcon} title="No recipes yet" />
        )}
        {all.length > 0 && shown.length === 0 && (
          <EmptyState icon={SlidersHorizontalIcon} title="No recipes match" />
        )}
        {groupRecipes(shown, view.group).map((g) => {
          const grid = (
            <RecipeGrid size={size}>
              {g.recipes.map((r) => (
                <LibraryCard
                  key={r.item.id}
                  id={r.item.id}
                  name={r.item.title}
                  photo={r.photo && photos.get(r.photo.path)}
                  cuisine={r.heading.cuisine ?? undefined}
                  draft={r.state === 'active'}
                  favourite={r.favourite}
                  mine={r.mine}
                  selecting={choosing.choosing}
                  selected={choosing.chosen.has(r.item.id)}
                  // Only my own are chosen: a member's fades, saying whose.
                  unavailable={r.mine ? undefined : `${spaces.firstName(r.item.owner_id)}’s`}
                  actions={actions}
                />
              ))}
            </RecipeGrid>
          )
          return g.label ? (
            <section key={g.key}>
              <SectionLabel>{g.label}</SectionLabel>
              {grid}
            </section>
          ) : (
            <div key={g.key}>{grid}</div>
          )
        })}
      </FilterLayout>
      <FilterDialog
        open={sheet}
        onOpenChange={setSheet}
        colour="green"
        onReset={reset}
        show={shown.length === 1 ? 'Show 1 recipe' : `Show ${shown.length} recipes`}
      >
        <FilterPanel
          bare
          groups={groups}
          active={chosenCount > 0}
          onChange={onChange}
          onReset={reset}
        >
          {stateFilter}
        </FilterPanel>
      </FilterDialog>
    </>
  )
}

function IdeaRow({
  idea,
  choosing,
  chosen,
  onChoose,
  onStart,
  onOpen,
  onMakeDraft,
  onImport,
}: {
  idea: RecipeView
  choosing: boolean
  chosen: boolean
  onChoose: (on: boolean) => void
  onStart?: () => void
  onOpen: () => void
  onMakeDraft: () => void
  onImport: () => void
}) {
  const longPress = useLongPress(onStart)
  const fields = idea.defaultVariation?.fields
  const source = fields?.sources[0]
  return (
    <div {...longPress}>
      <ItemRow
        leading={
          choosing && idea.mine ? (
            <Checkbox
              colour="green"
              checked={chosen}
              onCheckedChange={onChoose}
              aria-label={idea.item.title}
            />
          ) : (
            <TypeTile colour="green" icon={ChefHatIcon} />
          )
        }
        title={idea.item.title}
        meta={[
          source && (
            <span key="source" className="inline-flex items-center gap-1">
              <LinkIcon className="size-3.5" /> {sourceHost(source)}
            </span>
          ),
          capturedWhen(idea.item.created_at),
          fields?.notes,
        ].filter(Boolean)}
        sync={idea.item.sync}
        menu={
          idea.mine && !choosing ? (
            <MoreMenu>
              <DropdownMenuItem onClick={onMakeDraft}>
                <ChefHatIcon /> Make it a draft
              </DropdownMenuItem>
              {source && (
                <DropdownMenuItem onClick={onImport}>
                  <SparklesIcon /> Import from its link
                </DropdownMenuItem>
              )}
              <DropdownMenuItem variant="destructive" onClick={() => deleteRecipes([idea], 'idea')}>
                <Trash2Icon /> Delete
              </DropdownMenuItem>
            </MoreMenu>
          ) : undefined
        }
        onOpen={choosing ? () => idea.mine && onChoose(!chosen) : onOpen}
      />
    </div>
  )
}

function Ideas({
  recipes,
  loading,
  onOpen,
  onMakeDraft,
  onImport,
  onChoosing,
}: {
  recipes: RecipeView[]
  loading: boolean
  onOpen: (id: string) => void
  onMakeDraft: (idea: RecipeView) => void
  onImport: (idea: RecipeView) => void
  onChoosing: (on: boolean) => void
}) {
  const [search, setSearch] = useState('')
  const { ideaSort, ideaSortDir, change } = useLibraryView()
  const choosing = useChoosing(onChoosing)
  const ideas = ideaRecipes(recipes, search, ideaSort, ideaSortDir)
  const any = recipes.some((r) => r.state === 'idea')
  const picked = ideas.filter((r) => choosing.chosen.has(r.item.id))
  const act = (fn: (rs: RecipeView[]) => void) => () => {
    if (picked.length) fn(picked)
    choosing.done()
  }

  return (
    <div className="flex max-w-reading flex-col gap-4">
      {choosing.choosing ? (
        // Ideas are deleted, never archived (Joe, 20 October).
        <SelectionBar
          count={picked.length}
          onDone={choosing.done}
          actions={[
            {
              label: 'Delete',
              icon: Trash2Icon,
              onClick: act((rs) => deleteRecipes(rs, 'idea')),
              destructive: true,
            },
          ]}
        />
      ) : (
        <div className="flex items-center gap-2">
          <SearchField label="Search ideas" value={search} onChange={setSearch} />
          <SortMenu<IdeaSort>
            options={IDEA_SORTS}
            value={ideaSort}
            direction={ideaSortDir}
            onChange={(ideaSort, ideaSortDir) => change({ ideaSort, ideaSortDir })}
          />
          <Button
            variant="ghost"
            size="sm"
            className="max-md:hidden"
            onClick={() => choosing.start()}
          >
            <ListChecksIcon /> Select
          </Button>
        </div>
      )}
      {!loading && !any && <EmptyState icon={StickyNoteIcon} title="No ideas yet" />}
      {any && ideas.length === 0 && <EmptyState icon={SearchIcon} title="No ideas match" />}
      {ideas.length > 0 && (
        <ItemList>
          {ideas.map((i) => (
            <IdeaRow
              key={i.item.id}
              idea={i}
              choosing={choosing.choosing}
              chosen={choosing.chosen.has(i.item.id)}
              onChoose={(on) => choosing.choose(i.item.id, on)}
              onStart={choosing.choosing || !i.mine ? undefined : () => choosing.start(i.item.id)}
              onOpen={() => onOpen(i.item.id)}
              onMakeDraft={() => onMakeDraft(i)}
              onImport={() => onImport(i)}
            />
          ))}
        </ItemList>
      )}
    </div>
  )
}
