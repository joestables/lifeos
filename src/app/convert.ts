import { useNavigate } from '@tanstack/react-router'
import { toast } from '@/components/ui/sonner'
import { convertItem, settingsNow, updateItem, type Item } from '@/data'
import { eventAsTask, taskAsEvent } from '@/lib/events'
import { typeLook } from '@/lib/item-types'

/** "a Task", "an Event". */
const withArticle = (label: string) => `${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label}`

/**
 * Converts an Item in place (ITM-004), saying so, with Undo. A Task and an
 * Event swap their times (EVT-005): the server maps them, and they are laid
 * over here too so they show at once, offline as well. Made a Recipe, it
 * offers Open rather than Undo.
 */
export function useConvert() {
  const navigate = useNavigate()
  return (item: Item, type: string) => {
    // Read when it is converted: a row that offers it isn't drawn again with every write.
    const settings = settingsNow()
    convertItem(item.id, type)
    // Made a Recipe it is an Idea, its text the Idea's notes (RCP-002 4): no way
    // back that keeps the text, so it opens instead of undoing.
    if (type === 'recipe') {
      toast('Converted into a Recipe', {
        action: {
          label: 'Open',
          onClick: () => void navigate({ to: '/recipes/$id', params: { id: item.id } }),
        },
      })
      return
    }
    const swapped =
      item.type === 'task' && type === 'event'
        ? taskAsEvent(item, settings.timezone)
        : item.type === 'event' && type === 'task'
          ? eventAsTask(item, settings.timezone)
          : null
    if (swapped) updateItem(item.id, swapped)
    toast(`Converted into ${withArticle(typeLook(type).label)}`, {
      action: { label: 'Undo', onClick: () => convertItem(item.id, item.type) },
    })
  }
}
