import {
  BellPlusIcon,
  BotMessageSquareIcon,
  MessageCirclePlusIcon,
  SparklesIcon,
  SquarePenIcon,
  WandSparklesIcon,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/**
 * How Capture's button looks: `pen`, a pen on a square and "Capture" (Joe's
 * choice, 15 November: it makes a Note as often as a Reminder, so no
 * bell); `bell` and `ghost`, the looks it had before, kept to draw earlier
 * designs; `sparkles`, `bot` and `wand`, drafts of Chat's button, which will
 * take its place (CHT-001), drawn on /design-chat only.
 */
export type CaptureLook = 'ghost' | 'bell' | 'pen' | 'sparkles' | 'bot' | 'wand'

const ICONS: Record<CaptureLook, LucideIcon> = {
  ghost: MessageCirclePlusIcon,
  bell: BellPlusIcon,
  pen: SquarePenIcon,
  sparkles: SparklesIcon,
  bot: BotMessageSquareIcon,
  wand: WandSparklesIcon,
}
const CHAT: readonly CaptureLook[] = ['sparkles', 'bot', 'wand']

/**
 * Capture's button (components.md, NEW-001): a pen and "Capture", a glass pill, at
 * the top right of every page — in a computer's PageHeader, with N in its
 * Tooltip, and in a phone's top bar.
 */
export function CaptureButton({
  onClick,
  look = 'pen',
  className,
}: {
  onClick: () => void
  look?: CaptureLook
  className?: string
}) {
  const Icon = ICONS[look]
  const name = CHAT.includes(look) ? 'Chat' : 'Capture'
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
