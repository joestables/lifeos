import { TagIcon } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LabelPicker } from '@/components/lifeos/LabelPicker'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import { loadNoteEditor } from '@/components/lifeos/note/load'
import type { NoteMedia } from '@/components/lifeos/note/media'
import {
  addLabel,
  createItem,
  createLabel,
  holdImage,
  linkTitle,
  queue,
  removeImages,
  removeLabel,
  updateItem,
  useLabels,
  usePhotoUrls,
  type Item,
  type ItemFields,
} from '@/data'
import { photoIds, photoPath } from '@/lib/note-body'
import { resizePhoto } from '@/lib/photo-resize'

// The editor is only loaded when a Note opens (ADR-0046).
const NoteEditor = lazy(loadNoteEditor)

/** How long typing pauses before it is kept. */
const PAUSE = 400

/**
 * A Note, written in place (NTE-001): kept as it is typed, with nothing to
 * save, offline too. A new one is made by its first change, so one closed
 * untouched leaves nothing behind. Its Labels are under it (NTE-002). Its
 * photos are held on the device until they can be sent; one taken out goes
 * when the Note is closed, so Undo can bring it back until then (NTE-012,
 * ADR-0072).
 */
export function NoteBody({ item, draft }: { item: Item; draft: boolean }) {
  const [title, setTitle] = useState(item.title)
  const kept = useRef(!draft)
  const waiting = useRef<ItemFields>({})
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    const patch = waiting.current
    waiting.current = {}
    if (Object.keys(patch).length === 0) return
    if (kept.current) updateItem(item.id, patch)
    else {
      createItem('note', patch, item.id)
      kept.current = true
    }
  }, [item.id])

  /** Makes a new Note now, for a Label to go on. */
  const keep = () => {
    if (kept.current) return flush()
    waiting.current = { title, ...waiting.current }
    flush()
  }

  const keepNow = useRef(keep)
  useEffect(() => {
    keepNow.current = keep
  })

  const change = (patch: ItemFields) => {
    Object.assign(waiting.current, patch)
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, PAUSE)
  }

  // The photos it has had while open, and its body as last typed.
  const photos = useRef(new Set(photoIds(item.body)))
  const latest = useRef(item.body)

  // Closing, leaving the page or the app keeps what was typed.
  useEffect(() => {
    const had = photos.current
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
      const kept = new Set(photoIds(latest.current))
      const gone = [...had].filter((id) => !kept.has(id))
      if (gone.length) removeImages(item.id, gone)
    }
  }, [flush, item.id])

  const media = useMemo<NoteMedia>(
    () => ({
      usePhoto: (id) => {
        const path = photoPath(item.id, id)
        return usePhotoUrls([path]).get(path)
      },
      addPhoto: async (file) => {
        try {
          const photo = await resizePhoto(file)
          keepNow.current()
          const id = holdImage(item.id, photo)
          photos.current.add(id)
          return id
        } catch {
          toast.error('That photo can’t be read')
          return null
        }
      },
      linkTitle,
    }),
    [item.id],
  )

  const { labels, itemLabels } = useLabels(queue)
  const chosen = useMemo(
    () => new Set(itemLabels.filter((r) => r.item_id === item.id).map((r) => r.label_id)),
    [itemLabels, item.id],
  )
  const byName = useMemo(() => [...labels].sort((a, b) => a.name.localeCompare(b.name)), [labels])

  return (
    <Suspense fallback={<div className="h-32" />}>
      <NoteEditor
        title={title}
        body={item.body ?? ''}
        autoFocusTitle={draft}
        onTitleChange={(t) => {
          setTitle(t)
          change({ title: t })
        }}
        onBodyChange={(body) => {
          latest.current = body
          change({ body })
        }}
        media={media}
        footer={
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {byName
              .filter((l) => chosen.has(l.id))
              .map((l) => (
                <Badge key={l.id}>{l.name}</Badge>
              ))}
            <LabelPicker
              trigger={
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <TagIcon /> Label
                </Button>
              }
              labels={byName}
              chosen={chosen}
              onToggle={(id, on) => {
                keep()
                if (on) addLabel(item.id, id)
                else removeLabel(item.id, id)
              }}
              onCreate={(name) => {
                keep()
                addLabel(item.id, createLabel(name))
              }}
            />
          </div>
        }
      />
    </Suspense>
  )
}
