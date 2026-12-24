import { createFileRoute, notFound } from '@tanstack/react-router'
import {
  CalendarDaysIcon,
  ChefHatIcon,
  DumbbellIcon,
  HouseIcon,
  ShirtIcon,
  StickyNoteIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  AppShell,
  ChatComposer,
  ChatConfirm,
  ChatDoing,
  ChatMine,
  ChatOffline,
  ChatAbout,
  ChatPanel,
  ChatStarts,
  ChatReply,
  HomeColumns,
  HomeSection,
  ItemList,
  ItemRow,
  OutfitPicture,
  RoutineList,
  RoutineStart,
  RoutineTile,
  PageHeader,
  TYPE_ICONS,
  TypeTile,
  type ChatConfirmRow,
  type DrawerPage,
  type TypeColour,
} from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'

/**
 * Chat's design (its plan, step 3), drawn with the real components and
 * made-up data for Joe to choose and agree. In development and preview
 * builds only, as /design is. `?screen=` is a conversation (start, made,
 * confirm, recipe, open, photo, plan, wear, speaking, routine, routines, offline, closed). "Now" is Wednesday 23 December.
 */
export const Route = createFileRoute('/design-chat')({
  beforeLoad: () => {
    if (!__DESIGN_PAGE__) throw notFound()
  },
  validateSearch: (s: Record<string, unknown>): { screen?: string } =>
    typeof s.screen === 'string' ? { screen: s.screen } : {},
  component: Screens,
})

const PAGES: DrawerPage[] = [
  { to: '/design-chat', label: 'Home', colour: 'none', icon: HouseIcon, count: 5 },
  { to: '/calendar', label: 'Calendar', colour: 'blue', icon: CalendarDaysIcon },
  { to: '/notes', label: 'Notes', colour: 'yellow', icon: StickyNoteIcon },
  { to: '/recipes', label: 'Recipes', colour: 'green', icon: ChefHatIcon },
  { to: '/gym', label: 'Gym', colour: 'coral', icon: DumbbellIcon },
  { to: '/wardrobe', label: 'Wardrobe', colour: 'orange', icon: ShirtIcon },
]
const nothing = () => {}

function Row({
  type,
  colour,
  title,
  meta,
  trailing,
}: {
  type: string
  colour: TypeColour
  title: string
  meta: string[]
  trailing?: ReactNode
}) {
  return (
    <ItemRow
      leading={<TypeTile colour={colour} icon={TYPE_ICONS[type]!} />}
      title={title}
      meta={meta}
      trailing={trailing}
      onOpen={nothing}
    />
  )
}
const Undo = () => (
  <Button variant="ghost" size="sm">
    Undo
  </Button>
)

function Home() {
  const task = (title: string, meta: string[]) => (
    <ItemRow leading={<Checkbox colour="blue" aria-label={title} />} title={title} meta={meta} />
  )
  return (
    <>
      <PageHeader title="Today" eyebrow="Wednesday 23 December" />
      <div className="px-5 pb-9 sm:px-9">
        <HomeColumns
          left={[
            <HomeSection key="s" icon={CalendarDaysIcon} colour="blue" title="Schedule">
              <ItemList flush>
                <Row type="event" colour="blue" title="Team catch-up" meta={['10:00–10:30']} />
                <Row type="event" colour="blue" title="Dentist" meta={['14:30–15:00', 'High St']} />
                <Row type="reminder" colour="blue" title="Bins out" meta={['19:00']} />
              </ItemList>
            </HomeSection>,
            <HomeSection key="t" icon={TYPE_ICONS.task!} colour="blue" title="Tasks" aside="3 left">
              <ItemList flush>
                {task('Wrap presents', ['Today'])}
                {task('Renew car insurance', ['Due Mon 28 Dec'])}
                {task('Book train to Leeds', ['Today'])}
              </ItemList>
            </HomeSection>,
          ]}
          right={[
            <HomeSection key="m" icon={TYPE_ICONS.meal!} colour="green" title="Meals">
              <ItemList flush>
                <Row
                  type="meal"
                  colour="green"
                  title="Katsu curry"
                  meta={['Dinner', '2 servings']}
                />
              </ItemList>
            </HomeSection>,
            <HomeSection key="w" icon={DumbbellIcon} colour="coral" title="Workout">
              <ItemList flush>
                <Row type="workout" colour="coral" title="Push" meta={['17:30', '6 exercises']} />
              </ItemList>
            </HomeSection>,
          ]}
        />
      </div>
    </>
  )
}

// Sample fixtures, for the drawing only.
const match = (title: string, meta: string, already = false): ChatConfirmRow => ({
  key: title,
  title,
  meta,
  already,
})
const MATCHES: ChatConfirmRow[] = [
  match('Crystal Palace v Arsenal', 'Sun 27 Dec, 19:00', true),
  match('Fulham v Arsenal', 'Wed 30 Dec, 19:30'),
  match('Arsenal v Ipswich Town', 'Sat 2 Jan, 15:00'),
  match('Arsenal v Brentford', 'Tue 5 Jan, 19:30'),
  match('Hull City v Arsenal', 'Sat 16 Jan, 15:00'),
  match('Arsenal v Newcastle United', 'Sat 23 Jan, 17:30'),
  match('Arsenal v Crystal Palace', 'Wed 3 Mar, all day · No time yet'),
]

function Conversation({ name }: { name: string }) {
  if (name === 'made')
    return (
      <>
        <ChatMine>Dinner at Dishoom Friday 7pm, and remind me to book a taxi at 5</ChatMine>
        <ChatReply words="Done.">
          <ItemList>
            <Row
              type="event"
              colour="blue"
              title="Dinner at Dishoom"
              meta={['Event', 'Fri 25 Dec, 19:00']}
              trailing={<Undo />}
            />
            <Row
              type="reminder"
              colour="blue"
              title="Book a taxi"
              meta={['Reminder', 'Fri 25 Dec, 17:00']}
              trailing={<Undo />}
            />
          </ItemList>
        </ChatReply>
        <ChatMine>What else is on this week?</ChatMine>
        <ChatReply words="Two more things before Sunday.">
          <ItemList>
            <Row type="workout" colour="coral" title="Pull" meta={['Thu 24 Dec, 09:00']} />
            <Row type="event" colour="blue" title="Lunch at Mum’s" meta={['Sat 26 Dec, 13:00']} />
          </ItemList>
        </ChatReply>
      </>
    )
  if (name === 'confirm')
    return (
      <>
        <ChatMine>
          Find me all the Arsenal games left in the 2026–2027 season and add them as Events
        </ChatMine>
        <ChatReply>
          <ChatDoing>Searched “Arsenal fixtures 2026–27” · en.wikipedia.org</ChatDoing>
          <p>Seven matches found. One is already on your Calendar.</p>
          <ChatConfirm
            rows={MATCHES}
            onConfirm={nothing}
            onCancel={nothing}
            action={(n) => (n === 1 ? 'Add 1 Event' : `Add ${n} Events`)}
          />
        </ChatReply>
      </>
    )
  if (name === 'recipe')
    return (
      <>
        <ChatMine>Create a recipe for egg fried rice</ChatMine>
        <ChatReply words="Here’s a draft. Nothing is saved until you keep it.">
          <Card className="gap-3 p-4">
            <div className="flex items-center gap-3">
              <TypeTile colour="green" icon={TYPE_ICONS.recipe!} size="md" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">Egg fried rice</div>
                <div className="text-sm text-muted-foreground">
                  Draft · 2 servings · 15 min · 8 ingredients
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm">
                Discard
              </Button>
              <Button size="sm">Check draft</Button>
            </div>
          </Card>
        </ChatReply>
        <ChatMine>Move the dentist to Tuesday</ChatMine>
        <ChatReply words="Which one?">
          <ItemList>
            <Row type="event" colour="blue" title="Dentist" meta={['Today, 14:30']} />
            <Row type="event" colour="blue" title="Dentist check-up" meta={['Mon 11 Jan, 09:00']} />
          </ItemList>
        </ChatReply>
      </>
    )
  if (name === 'open')
    return (
      <>
        <ChatMine>Make it a bit spicier</ChatMine>
        <ChatReply words="Here’s a new variation, as a draft. The original is as it was.">
          <ItemList>
            <Row
              type="variation"
              colour="green"
              title="Spicier"
              meta={['Draft variation', 'Katsu curry']}
              trailing={<Undo />}
            />
          </ItemList>
        </ChatReply>
      </>
    )
  if (name === 'plan')
    return (
      <>
        <ChatMine>
          Plan three dinners around my gym days, from recipes I haven’t cooked lately
        </ChatMine>
        <ChatReply words="3 Meals to add.">
          <ChatConfirm
            colour="green"
            rows={[
              {
                key: '1',
                title: 'Chicken pie',
                meta: 'Sun 27 Dec, dinner',
                why: 'No gym, time to bake · 75 min · Never cooked',
              },
              {
                key: '2',
                title: 'Katsu curry',
                meta: 'Mon 28 Dec, dinner',
                why: 'After Push · 55 min · Last cooked Tue 1 Dec',
              },
              {
                key: '3',
                title: 'Prawn linguine',
                meta: 'Wed 30 Dec, dinner',
                why: 'Quick after Pull · 25 min · Last cooked Sat 14 Nov',
              },
            ]}
            onConfirm={nothing}
            onCancel={nothing}
            action={(n) => `Add ${n} Meals`}
          />
        </ChatReply>
      </>
    )
  if (name === 'wear')
    return (
      <>
        <ChatMine>What should I wear for lunch on Saturday?</ChatMine>
        <ChatReply words="1 Outfit to add.">
          <ChatConfirm
            colour="orange"
            rows={[
              {
                key: '1',
                title: 'Outfit',
                meta: 'Sat 26 Dec',
                why: 'White Oxford shirt, Navy chinos, Brown boots. Smart enough for lunch at Mum’s',
                picture: (
                  <OutfitPicture
                    photos={[undefined, undefined, undefined]}
                    className="w-24 shrink-0 self-start rounded-md"
                  />
                ),
              },
            ]}
            onConfirm={nothing}
            onCancel={nothing}
            action={() => 'Add'}
          />
        </ChatReply>
      </>
    )
  if (name === 'photo')
    return (
      <>
        <ChatMine photo>Add this to my calendar</ChatMine>
        <ChatReply words="1 Event to add.">
          <ChatConfirm
            rows={[{ key: '1', title: 'Winter Lights', meta: 'Sat 16 Jan, 18:30' }]}
            onConfirm={nothing}
            onCancel={nothing}
            action={() => 'Add'}
          />
        </ChatReply>
      </>
    )
  if (name === 'routine')
    return (
      <>
        <ChatMine>
          Create a routine to check the Arsenal fixtures daily and update in my calendar if there
          are any changes
        </ChatMine>
        <ChatReply words="Start this routine?">
          <RoutineStart
            name="Arsenal fixtures"
            when="Every day, 07:00"
            does={[
              'Moves matches on your Calendar when their day or time changes',
              'Tells you of new matches, to add',
            ]}
            onStart={nothing}
            onCancel={nothing}
          />
        </ChatReply>
      </>
    )
  if (name === 'routines')
    return (
      <>
        <ChatMine>Routines</ChatMine>
        <ChatReply words="Your routines:">
          <RoutineList
            routines={[
              {
                id: '1',
                name: 'Arsenal fixtures',
                when: 'Every day, 07:00',
                last: 'Today 07:00 · No changes',
                paused: false,
              },
              {
                id: '2',
                name: 'Three dinners',
                when: 'Every Sunday, 18:00',
                last: 'Sun 20 Dec 18:00 · Try chicken katsu',
                paused: true,
              },
            ]}
            onRun={nothing}
            onPause={nothing}
            onDelete={nothing}
          />
        </ChatReply>
        <ChatMine>Make the dinners one Saturdays</ChatMine>
        <ChatReply words="Done.">
          <ItemList>
            <ItemRow
              leading={<RoutineTile />}
              title="Three dinners"
              meta={['Changed', 'Every Saturday, 18:00']}
              trailing={<Undo />}
            />
          </ItemList>
        </ChatReply>
      </>
    )
  if (name === 'offline')
    return (
      <>
        <ChatMine>Ceramics class for the anniversary?</ChatMine>
        <ChatReply>
          <ChatOffline>No connection</ChatOffline>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Save as a Note
            </Button>
          </div>
        </ChatReply>
        <ChatMine>Remind me 9am tomorrow to text John</ChatMine>
        <ChatReply words="Done.">
          <ItemList>
            <Row
              type="reminder"
              colour="blue"
              title="Text John"
              meta={['Reminder', 'Thu 24 Dec, 09:00']}
              trailing={<Undo />}
            />
          </ItemList>
        </ChatReply>
      </>
    )
  return null
}

const STARTS = ['What’s on today?', 'What did I plan for dinner?', 'Add milk to the shop']

function Screens() {
  const { screen = 'made' } = Route.useSearch()
  const name = screen
  const [open, setOpen] = useState(name !== 'closed')
  const start = name === 'start'
  const [text, setText] = useState(name === 'speaking' ? 'Remind me at nine tomorrow to' : '')
  return (
    <>
      <AppShell
        pages={PAGES}
        me={{ name: 'Joe', space: 'Personal' }}
        sync={{ pending: 0, failed: 0 }}
        onChat={() => setOpen(!open)}
        onSearch={nothing}
        onRefresh={nothing}
      >
        <Home />
      </AppShell>
      {open && (
        <ChatPanel
          onClose={() => setOpen(false)}
          onNew={start ? undefined : nothing}
          composer={
            <>
              {start && <ChatStarts starts={STARTS} onChoose={nothing} />}
              {name === 'open' && (
                <ChatAbout
                  colour="green"
                  icon={TYPE_ICONS.recipe!}
                  title="Katsu curry"
                  onLeaveOut={nothing}
                />
              )}
              <ChatComposer
                value={text}
                onValueChange={setText}
                onSend={nothing}
                onPhoto={nothing}
                onListen={nothing}
                listening={name === 'speaking'}
              />
            </>
          }
        >
          <Conversation name={name} />
        </ChatPanel>
      )}
    </>
  )
}
