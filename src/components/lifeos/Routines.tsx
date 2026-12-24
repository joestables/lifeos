import { EllipsisIcon, PauseIcon, PlayIcon, RepeatIcon, Trash2Icon, ZapIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ItemList } from './ItemList'
import { ItemRow } from './ItemRow'
import { TypeTile } from './TypeTile'

/** A Routine isn't an Item, so its tile has no Type's colour. */
export const RoutineTile = ({ size }: { size?: 'md' }) => (
  <TypeTile colour="none" icon={RepeatIcon} size={size} />
)

/**
 * A Routine to start (components.md; ROU-001 1): its name, when it runs and
 * what it will do by itself, waiting for my OK.
 */
export function RoutineStart({
  name,
  when,
  does,
  busy = false,
  onStart,
  onCancel,
}: {
  name: string
  when: string
  does: readonly string[]
  busy?: boolean
  onStart: () => void
  onCancel: () => void
}) {
  return (
    <Card data-slot="routine-start" className="gap-3 p-4">
      <div className="flex items-center gap-3">
        <RoutineTile size="md" />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{name}</div>
          <div className="text-sm text-muted-foreground tabular-nums">{when}</div>
        </div>
      </div>
      <ul aria-label="What it does by itself" className="flex flex-col gap-1 text-sm">
        {does.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" disabled={busy} onClick={onStart}>
          {busy ? 'Starting' : 'Start routine'}
        </Button>
      </div>
    </Card>
  )
}

export interface RoutineRowProps {
  id: string
  name: string
  when: string
  /** How it last went: "Today 07:00 · No changes". */
  last?: string
  paused: boolean
  busy?: boolean
}

/** My Routines (ROU-005): each with when it runs, how it last went, and its menu. */
export function RoutineList({
  routines,
  onRun,
  onPause,
  onDelete,
}: {
  routines: readonly RoutineRowProps[]
  onRun: (id: string) => void
  onPause: (id: string, paused: boolean) => void
  onDelete: (id: string) => void
}) {
  return (
    <ItemList>
      {routines.map((r) => (
        <ItemRow
          key={r.id}
          leading={<RoutineTile />}
          title={r.name}
          meta={[
            r.busy ? 'Running' : r.paused ? 'Paused' : r.when,
            r.busy ? undefined : r.last,
          ].filter(Boolean)}
          past={r.paused}
          trailing={
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`More for ${r.name}`}
                    disabled={r.busy}
                  />
                }
              >
                <EllipsisIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onRun(r.id)}>
                  <ZapIcon /> Run now
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPause(r.id, !r.paused)}>
                  {r.paused ? <PlayIcon /> : <PauseIcon />} {r.paused ? 'Resume' : 'Pause'}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => onDelete(r.id)}>
                  <Trash2Icon /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />
      ))}
    </ItemList>
  )
}
