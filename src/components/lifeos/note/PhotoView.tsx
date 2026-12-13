import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StoredPicture } from '../StoredPicture'
import { useNoteMedia } from './media'

/**
 * A photo in a Note (NTE-012): its block's width, its own height; a quiet
 * frame while its picture comes. Selected, it is ringed, and Delete takes
 * it out.
 */
export function PhotoView({ node, selected }: ReactNodeViewProps) {
  const url = useNoteMedia().usePhoto(String(node.attrs.id))
  return (
    <NodeViewWrapper
      data-drag-handle=""
      className={cn('overflow-hidden rounded-sm bg-muted', selected && 'ring-3 ring-ring-soft')}
    >
      {url ? (
        <StoredPicture src={url} alt="" className="block h-auto w-full" />
      ) : (
        <div className="grid aspect-[4/3] place-items-center text-muted-foreground">
          <ImageIcon aria-hidden className="size-6" />
        </div>
      )}
    </NodeViewWrapper>
  )
}
