import { createContext } from 'react'
import type { ChatLook } from './ChatButton'

/** Opens Chat, from the AppShell to each page's PageHeader (components.md#pageheader). */
export const ShellChat = createContext<(() => void) | undefined>(undefined)

/** The drawer's pages and Settings, by path: what a page's title in the browser names it under. */
export const ShellPages = createContext<readonly { to: string; label: string }[]>([])

/** How Chat's button looks. */
export const ShellChatLook = createContext<ChatLook>('sparkles')

/**
 * Chat beside an Item's popup (CHT-013): what opens it, for the popup's own
 * button, and whether it is open, when the popup lets me use Chat over it.
 */
export const PopupChat = createContext<{ open: boolean; onChat: () => void } | null>(null)
