import {
  BellPlusIcon,
  MessageCirclePlusIcon,
  SparklesIcon,
  SquarePenIcon,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/**
 * How the button at the top right looks: `sparkles` and "Chat" (Joe, 23
 * December); `pen`, `bell` and `ghost`, Capture's looks before it, kept to
 * draw earlier designs.
 */
export type ChatLook = 'sparkles' | 'pen' | 'bell' | 'ghost'

const ICONS: Record<ChatLook, LucideIcon> = {
  sparkles: SparklesIcon,
  pen: SquarePenIcon,
  bell: BellPlusIcon,
  ghost: MessageCirclePlusIcon,
}

/**
 * Chat's button (components.md, CHT-001): sparkles and "Chat", a glass pill,
 * at the top right of every page — in a computer's PageHeader, with N in its
 * Tooltip, and in a phone's top bar.
 */
export function ChatButton({
  onClick,
  look = 'sparkles',
  className,
}: {
  onClick: () => void
  look?: ChatLook
  className?: string
}) {
  const Icon = ICONS[look]
  const name = look === 'sparkles' ? 'Chat' : 'Capture'
  const button = (
    <Button
      variant="outline"
      onClick={onClick}
      className={cn(
        'gap-2 pr-4 pl-3.5',
        look === 'ghost'
          ? '[&_svg:not([class*=size-])]:size-5'
          : '[&_svg:not([class*=size-])]:size-[18px]',
        className,
      )}
    />
  )
  return (
    <Tooltip>
      <TooltipTrigger render={button}>
        <Icon aria-hidden />
        {name}
      </TooltipTrigger>
      <TooltipContent>
        {name} <Kbd>N</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
