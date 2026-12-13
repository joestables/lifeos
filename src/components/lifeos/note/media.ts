import { createContext, useContext } from 'react'

/**
 * What a Note's editor asks of the app (ADR-0072): its photos' pictures,
 * keeping a new photo, and a link's page's title.
 */
export interface NoteMedia {
  /** A photo's picture, as a hook: the same function every time. */
  usePhoto: (id: string) => string | undefined
  /** Keeps a photo chosen, pasted or dropped: its id, or null when it can't be read. */
  addPhoto: (file: File) => Promise<string | null>
  /** A link's page's title: null when it can't be found (NTE-013 2). */
  linkTitle: (href: string) => Promise<string | null>
}

export const NoteMediaContext = createContext<NoteMedia | null>(null)

export function useNoteMedia(): NoteMedia {
  const media = useContext(NoteMediaContext)
  if (!media) throw new Error('A Note’s editor needs its NoteMedia')
  return media
}
