import { addDays } from '@lifeos/recurrence'
import { Link } from '@tanstack/react-router'
import { CloudSunIcon, PlusIcon, ShirtIcon } from 'lucide-react'
import { useState } from 'react'
import {
  DayColumn,
  DayStrip,
  DayClothes,
  DayGarment,
  DayGarmentRow,
  DayOutfit,
  DayWeather,
  DragGhost,
  GarmentLine,
  MealDay,
  PlaceHere,
  PlacingBar,
  PlanToolbar,
  Text,
  type Forecast,
} from '@/components/lifeos'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from '@/components/ui/sonner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  createOutfitFromDay,
  useForecast,
  usePhotoUrls,
  type DayEntry,
  type GarmentView,
  type OutfitView,
  type WardrobeData,
} from '@/data'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { useMealDrag } from '@/hooks/use-meal-drag'
import { dayNote, stripTitle, useStripDays } from '@/hooks/use-strip-days'
import { fromIsoDay, shortDate } from '@/lib/dates'
import { matchesSearch } from '@/lib/wardrobe'
import { garmentFace } from './garment-face'
import { garmentCount, outfitName } from './outfit-actions'
import { PlannedPane, type Pick } from './outfits-tab'
import { dayLabel, moveEntry, place, returnToPlanned } from './day-actions'
import { SearchField } from '@/components/lifeos/SearchField'

/** Where a day's outfit dragged back into Planned outfits lands (WRD-021 6). */
const PLANNED = 'planned'

const month = new Intl.DateTimeFormat('en-GB', { month: 'short' })
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** A day's single garments made an outfit (WRD-023 1), unless they're one already. */
function createFromDay(singles: DayEntry[], wardrobe: WardrobeData, open: (id: string) => void) {
  const garments = singles.flatMap((e) => e.garments.map((g) => g.item.id))
  const same = wardrobe.sameOutfit(garments)
  if (same) {
    toast(`Already an outfit: ${outfitName(same)}`, {
      action: { label: 'Open', onClick: () => open(same.item.id) },
    })
    return
  }
  // Quietly: the day shows it made, as an outfit.
  createOutfitFromDay(singles.map((e) => e.item.id))
}

/** A day's "+" (WRD-022 1): an outfit or a single garment, from a search. */
export function AddClothesDialog({
  day,
  wardrobe,
  onClose,
}: {
  day: string
  wardrobe: WardrobeData
  onClose: () => void
}) {
  const [showing, setShowing] = useState<'outfits' | 'garments'>('outfits')
  const [search, setSearch] = useState('')
  const words = search.trim().toLowerCase()
  const outfits = wardrobe.outfits.filter(
    (o) =>
      !words ||
      o.name.toLowerCase().includes(words) ||
      o.garments.some((g) => matchesSearch(g, search)),
  )
  const garments = wardrobe.garments.filter((g) => !g.retired && matchesSearch(g, search))
  const photos = usePhotoUrls(
    showing === 'outfits'
      ? outfits.flatMap((o) => o.garments.map((g) => g.photo?.path))
      : garments.map((g) => g.photo?.path),
    'small',
  )
  const photoOf = (g: GarmentView) => (g.photo ? photos.get(g.photo.path) : undefined)
  const choose = (pick: Pick) => {
    place(pick, day)
    onClose()
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-colour="orange">
        <DialogHeader>
          <DialogTitle>Add to {dayLabel(day)}</DialogTitle>
        </DialogHeader>
        <Tabs value={showing} onValueChange={(v: 'outfits' | 'garments') => setShowing(v)}>
          <TabsList aria-label="Add">
            <TabsTrigger value="outfits">Outfits</TabsTrigger>
            <TabsTrigger value="garments">Garments</TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchField
          label={showing === 'outfits' ? 'Search outfits' : 'Search clothes'}
          value={search}
          onChange={setSearch}
        />
        <div className="flex flex-col gap-0.5">
          {showing === 'outfits'
            ? outfits.map((o) => (
                <OutfitChoice
                  key={o.item.id}
                  outfit={o}
                  photoOf={photoOf}
                  onChoose={() => choose({ kind: 'outfit', id: o.item.id })}
                />
              ))
            : garments.map((g) => (
                <GarmentLine
                  key={g.item.id}
                  garment={garmentFace(g, photoOf(g))}
                  onOpen={() => choose({ kind: 'garment', id: g.item.id })}
                />
              ))}
          {(showing === 'outfits' ? outfits : garments).length === 0 && (
            <Text as="p" size="sm" tone="muted">
              {showing === 'outfits' ? 'No outfits' : 'No garments'}
            </Text>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** An outfit to choose: its first garment's line, named for the outfit. */
function OutfitChoice({
  outfit,
  photoOf,
  onChoose,
}: {
  outfit: OutfitView
  photoOf: (g: GarmentView) => string | undefined
  onChoose: () => void
}) {
  const first = outfit.garments[0]
  if (!first) return null
  return (
    <GarmentLine
      garment={{
        ...garmentFace(first, photoOf(first)),
        brand: outfitName(outfit),
        colour: { name: garmentCount(outfit.garments.length), hex: first.colour?.hex ?? '' },
        category: outfit.garments
          .map((g) => g.category?.name)
          .filter(Boolean)
          .join(', '),
      }}
      onOpen={onChoose}
    />
  )
}

/**
 * Wardrobe's Week (WRD-020–WRD-025): one long strip of days on a computer,
 * opening two days back, and days down a phone from today, each day's
 * forecast at its head, then
 * its outfits, their garments joined, and its single garments; the Planned
 * outfits pane beside it, dragged from onto days (on a phone, chosen in
 * the tray and placed on a day).
 */
export function WardrobeWeek({
  wardrobe,
  day,
  onDay,
  onOpenOutfit,
  onOpenGarment,
}: {
  wardrobe: WardrobeData
  day: string
  onDay: (day: string) => void
  /** An outfit pressed, with the day's entry it was pressed on. */
  onOpenOutfit: (id: string, entry?: DayEntry) => void
  onOpenGarment: (id: string, entry?: DayEntry) => void
}) {
  const isMobile = useIsMobile()
  const today = wardrobe.today
  // A computer's strip opens two days back, a phone's list today (WRD-020 1).
  const start = isMobile ? day : addDays(day, -2)
  const strip = useStripDays(start)
  const week = isMobile ? Array.from({ length: 14 }, (_, i) => addDays(start, i)) : strip
  const [rev, setRev] = useState(0)
  const go = (to: string) => {
    onDay(to)
    setRev((n) => n + 1)
  }
  const [inView, setInView] = useState<string | null>(null)
  // The day the strip shows, scrolled or not: two on from its first in view.
  const shownDay = !isMobile && inView ? addDays(inView, 2) : day
  const forecast = useForecast(wardrobe.place)
  const [adding, setAdding] = useState<string | null>(null)
  const [picked, setPicked] = useState<Pick | undefined>()
  const entries = week.flatMap((d) => wardrobe.days.get(d) ?? [])
  const pickedOutfit =
    picked?.kind === 'outfit' ? wardrobe.outfits.find((o) => o.item.id === picked.id) : undefined
  const pickedGarment =
    picked?.kind === 'garment' ? wardrobe.garments.find((g) => g.item.id === picked.id) : undefined
  const photos = usePhotoUrls(
    [
      ...entries.flatMap((e) => e.garments.map((g) => g.photo?.path)),
      ...(pickedOutfit?.garments.map((g) => g.photo?.path) ?? []),
      ...wardrobe.planned.flatMap((o) => o.garments.map((g) => g.photo?.path)),
      pickedGarment?.photo?.path,
    ],
    'small',
  )
  const photoOf = (g: GarmentView) => (g.photo ? photos.get(g.photo.path) : undefined)
  const drag = useMealDrag(
    (key, drop) => {
      const [kind, id] = key.split(':')
      if (!id) return
      if (kind === 'worn') {
        const entry = entries.find((e) => e.item.id === id)
        if (!entry) return
        // Back into Planned outfits (WRD-021 6), quietly; a single garment has no place there.
        if (drop === PLANNED) returnToPlanned(entry)
        else moveEntry(entry, drop)
      } else if (drop !== PLANNED) place({ kind: kind as Pick['kind'], id }, drop)
    },
    { autoScroll: true },
  )
  // What's being dragged, for its picture under the pointer or finger.
  const draggedPhotos = (() => {
    const [kind, id] = drag.dragging?.split(':') ?? []
    if (kind === 'outfit')
      return wardrobe.outfits.find((o) => o.item.id === id)?.garments.map(photoOf) ?? []
    if (kind === 'garment') {
      const g = wardrobe.garments.find((x) => x.item.id === id)
      return g ? [photoOf(g)] : []
    }
    return entries.find((e) => e.item.id === id)?.garments.map(photoOf) ?? []
  })()

  const weatherOf = (d: string): Forecast | undefined => (d >= today ? forecast.days[d] : undefined)

  const outfitTile = (e: DayEntry, layout: 'column' | 'row') => (
    <button
      key={e.item.id}
      type="button"
      aria-label={`${e.item.title || 'Outfit'}, ${dayLabel(e.day)}`}
      className={cn(
        'min-w-0 rounded-row text-left outline-none focus-visible:ring-3 focus-visible:ring-ring-soft',
        // On a phone the outfit's tint wraps it alone (Joe, 20 November).
        layout === 'row' && 'max-w-full',
      )}
      onClick={() => e.outfit && onOpenOutfit(e.outfit.item.id, e)}
      {...drag.handle(`worn:${e.item.id}`)}
    >
      <DayOutfit
        name={e.outfit ? outfitName(e.outfit) : e.item.title || 'Outfit'}
        garments={e.garments.map((g) => garmentFace(g, photoOf(g)))}
        layout={layout}
        past={e.past}
        dragging={drag.dragging === `worn:${e.item.id}`}
      />
    </button>
  )
  const garmentTile = (e: DayEntry) =>
    e.garments.map((g) => (
      <button
        key={`${e.item.id}:${g.item.id}`}
        type="button"
        aria-label={`${g.title}, ${dayLabel(e.day)}`}
        className="min-w-0 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring-soft data-past:opacity-60"
        data-past={e.past || undefined}
        onClick={() => onOpenGarment(g.item.id, e)}
        {...drag.handle(`worn:${e.item.id}`)}
      >
        <DayGarment garment={garmentFace(g, photoOf(g))} alone />
      </button>
    ))
  const createButton = (singles: DayEntry[], phone: boolean) =>
    singles.length >= 2 &&
    (phone ? (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => createFromDay(singles, wardrobe, onOpenOutfit)}
      >
        <PlusIcon /> Create outfit
      </Button>
    ) : (
      // A narrow day: the shirt alone, named in its tooltip.
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Create outfit"
              className="self-center"
              onClick={() => createFromDay(singles, wardrobe, onOpenOutfit)}
            />
          }
        >
          <ShirtIcon />
        </TooltipTrigger>
        <TooltipContent>Create outfit</TooltipContent>
      </Tooltip>
    ))

  return (
    <div className="flex flex-col gap-4">
      <PlanToolbar
        title={stripTitle(isMobile ? start : (inView ?? start), today)}
        day={day}
        onChooseDay={go}
        layout="week"
        onToday={() => go(today)}
        onPrevious={() => go(addDays(shownDay, -7))}
        onNext={() => go(addDays(shownDay, 7))}
        step="week"
      />
      {!wardrobe.isLoading && !wardrobe.place && (
        <Alert>
          <CloudSunIcon />
          <AlertTitle>No weather yet</AlertTitle>
          <AlertDescription>Set the place for each day's forecast</AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" render={<Link to="/settings/wardrobe" />}>
              Set location
            </Button>
          </AlertAction>
        </Alert>
      )}
      {forecast.from && (
        <Text as="p" size="sm" tone="muted">
          Forecast from {clock.format(new Date(forecast.from))}
        </Text>
      )}
      {isMobile ? (
        <div className="flex flex-col gap-3">
          {week.map((d) => {
            const list = wardrobe.days.get(d) ?? []
            const singles = list.filter((e) => !e.outfit)
            const date = fromIsoDay(d)
            const w = weatherOf(d)
            return (
              <div key={d} data-day={d}>
                <MealDay
                  name={shortDate(date).slice(0, 3)}
                  date={`${date.getDate()} ${month.format(date)}`}
                  today={d === today}
                  note={dayNote(d, today)}
                  drop={d}
                  dropping={drag.over === d}
                  action={
                    <>
                      {w && <DayWeather forecast={w} />}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Add to ${dayLabel(d)}`}
                        onClick={() => setAdding(d)}
                      >
                        <PlusIcon />
                      </Button>
                    </>
                  }
                >
                  {list.length > 0 && (
                    // On one line while they fit (Joe, 20 November).
                    <DayClothes layout="row">
                      {list.filter((e) => e.outfit).map((e) => outfitTile(e, 'row'))}
                      {singles.length > 0 && (
                        <DayGarmentRow end={createButton(singles, true)}>
                          {singles.flatMap(garmentTile)}
                        </DayGarmentRow>
                      )}
                    </DayClothes>
                  )}
                  {picked && (
                    <PlaceHere
                      day={dayLabel(d)}
                      onClick={() => {
                        place(picked, d)
                        setPicked(undefined)
                      }}
                    />
                  )}
                </MealDay>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex items-start gap-6">
          <DayStrip start={start} rev={rev} visible={5} onShown={setInView} className="flex-1">
            <div role="group" aria-label="Days" className="flex w-max gap-2.5">
              {week.map((d) => {
                const list = wardrobe.days.get(d) ?? []
                const singles = list.filter((e) => !e.outfit)
                const date = fromIsoDay(d)
                const w = weatherOf(d)
                return (
                  <div
                    key={d}
                    data-strip-day={d}
                    data-drop={d}
                    className="flex w-(--strip-col) shrink-0 snap-start"
                  >
                    <DayColumn
                      name={shortDate(date).slice(0, 3)}
                      number={date.getDate()}
                      today={d === today}
                      coloured
                      outfitTall
                      dropping={drag.over === d}
                      subhead={w ? <DayWeather forecast={w} stacked /> : null}
                      add={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Add to ${dayLabel(d)}`}
                          onClick={() => setAdding(d)}
                        >
                          <PlusIcon />
                        </Button>
                      }
                    >
                      <DayClothes layout="column">
                        {list.filter((e) => e.outfit).map((e) => outfitTile(e, 'column'))}
                        {singles.length > 0 && (
                          <DayGarmentRow layout="column" end={createButton(singles, false)}>
                            {singles.flatMap(garmentTile)}
                          </DayGarmentRow>
                        )}
                      </DayClothes>
                    </DayColumn>
                  </div>
                )
              })}
            </div>
          </DayStrip>
          <PlannedPane
            wardrobe={wardrobe}
            onOpen={(id) => onOpenOutfit(id)}
            week={{
              drag: (key) => drag.handle(key),
              picked,
              onPick: setPicked,
              over: drag.over === PLANNED,
            }}
          />
        </div>
      )}
      {isMobile &&
        (picked ? (
          <PlacingBar
            photos={
              pickedOutfit
                ? pickedOutfit.garments.map(photoOf)
                : pickedGarment
                  ? [photoOf(pickedGarment)]
                  : []
            }
            what={
              pickedOutfit
                ? `${outfitName(pickedOutfit)} · ${garmentCount(pickedOutfit.garments.length)}`
                : (pickedGarment?.title ?? '')
            }
            onCancel={() => setPicked(undefined)}
          />
        ) : (
          <PlannedPane
            wardrobe={wardrobe}
            onOpen={(id) => onOpenOutfit(id)}
            week={{
              drag: (key) => drag.handle(key),
              picked,
              onPick: setPicked,
              dragging: drag.dragging !== null && !drag.dragging.startsWith('worn:'),
              over: drag.over === PLANNED,
            }}
          />
        ))}
      {drag.dragging && drag.point && <DragGhost point={drag.point} photos={draggedPhotos} />}
      {adding && (
        <AddClothesDialog day={adding} wardrobe={wardrobe} onClose={() => setAdding(null)} />
      )}
    </div>
  )
}
