import { nextRun, type RoutineAllow, type RoutineConfig } from '@lifeos/chat'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Json } from './database.types'
import { useQueueEntries } from './hooks'
import type { WriteQueue } from './queue/queue'
import type { QueueEntry } from './queue/store'
import { supabase } from './supabase'

/** Something Chat does for me again and again (ADR-0074). */
export interface Routine {
  id: string
  name: string
  kind: 'fixtures' | 'chat'
  config: RoutineConfig
  allow: RoutineAllow[]
  rule: string
  at_time: string
  paused: boolean
  last_at: string | null
  last_ok: boolean | null
  last_said: string | null
}

export const routinesKey = ['core', 'routines'] as const

async function fetchRoutines(): Promise<Routine[]> {
  const { data, error } = await supabase()
    .from('routines')
    .select('id, name, kind, config, allow, rule, at_time, paused, last_at, last_ok, last_said')
    .is('deleted_at', null)
    .order('created_at')
  if (error) throw error
  return data as unknown as Routine[]
}

/** Lays unsent changes over my Routines: one deleted is gone at once. */
export function applyPendingRoutines(
  rows: readonly Routine[],
  entries: readonly QueueEntry[],
): Routine[] {
  let out = [...rows]
  for (const e of entries) {
    if (e.fn !== 'update_routine') continue
    const { p_id, p_patch } = e.args as { p_id: string; p_patch: Record<string, unknown> }
    if (p_patch.deleted === true) out = out.filter((r) => r.id !== p_id)
    else out = out.map((r) => (r.id === p_id ? { ...r, ...(p_patch as Partial<Routine>) } : r))
  }
  return out
}

/** My Routines now (ROU-005 1): read afresh each time they are shown. */
export function useRoutines(queue: WriteQueue): { routines: Routine[]; isLoading: boolean } {
  const entries = useQueueEntries(queue)
  const query = useQuery({ queryKey: routinesKey, queryFn: fetchRoutines, staleTime: 0 })
  const routines = useMemo(
    () => applyPendingRoutines(query.data ?? [], entries),
    [query.data, entries],
  )
  return { routines, isLoading: query.isLoading }
}

const pad = (n: number) => String(n).padStart(2, '0')

export function routineWrites(queue: WriteQueue) {
  const updateRoutine = (id: string, patch: Record<string, unknown>): void => {
    queue.enqueue('update_routine', { p_id: id, p_patch: patch as unknown as Json }, [])
  }
  return {
    updateRoutine,
    /** Resumed, it runs at its next time, not for the one it missed. */
    pauseRoutine(r: Routine, paused: boolean): void {
      const now = new Date()
      const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
      updateRoutine(r.id, {
        paused,
        ...(paused
          ? {}
          : {
              next_at: nextRun(r, now, today, (day, time) =>
                new Date(`${day}T${time}`).toISOString(),
              ),
            }),
      })
    },
  }
}
