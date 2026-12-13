import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Days in one long strip that scrolls sideways (components.md#daystrip):
 * the Meal plan's and the Wardrobe's weeks on a computer. It opens with
 * `start` first; ‹ and › at its edges, halfway down, show whenever there
 * are days that way and move a week. Each day in `children` is marked
 * `data-strip-day` and is `--strip-col` wide, so `visible` days fill it.
 */
export function DayStrip({
  start,
  rev = 0,
  visible,
  onShown,
  children,
  className,
}: {
  /** The day the strip opens at, first; changed, it scrolls there. */
  start: string
  /** Raised to scroll back to `start` though it is unchanged: Today pressed again. */
  rev?: number
  /** How many days fill its width. */
  visible: number
  /** The first day in view, as it scrolls. */
  onShown?: (day: string) => void
  children: ReactNode
  className?: string
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [ends, setEnds] = useState({ back: false, on: false })
  const opened = useRef(false)

  const columns = () => [
    ...(scroller.current?.querySelectorAll<HTMLElement>('[data-strip-day]') ?? []),
  ]
  const update = useCallback(() => {
    const el = scroller.current
    if (!el) return
    setEnds({
      back: el.scrollLeft > 1,
      on: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    })
    const first = columns().find((c) => c.offsetLeft + c.offsetWidth / 2 >= el.scrollLeft)
    if (first?.dataset.stripDay) onShown?.(first.dataset.stripDay)
  }, [onShown])

  useLayoutEffect(() => {
    const el = scroller.current
    const day = columns().find((c) => c.dataset.stripDay === start)
    if (!el || !day) return
    el.scrollTo({ left: day.offsetLeft, behavior: opened.current ? 'smooth' : 'instant' })
    opened.current = true
    update()
  }, [start, rev, update])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const seen = new ResizeObserver(update)
    seen.observe(el)
    return () => seen.disconnect()
  }, [update])

  // A week at a time: seven days' widths.
  const move = (weeks: number) => {
    const el = scroller.current
    const [a, b] = columns()
    if (!el || !a) return
    const step = b ? b.offsetLeft - a.offsetLeft : a.offsetWidth
    el.scrollBy({ left: weeks * 7 * step, behavior: 'smooth' })
  }

  return (
    <div className={cn('relative min-w-0', className)}>
      <div
        ref={scroller}
        data-slot="day-strip"
        onScroll={update}
        style={{ '--strip-days': visible } as CSSProperties}
        className="relative @container snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [--strip-col:calc((100cqw-(var(--strip-days)-1)*0.625rem)/var(--strip-days))] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {ends.back && (
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Earlier days"
          className="absolute top-1/2 left-0 z-10 -translate-x-1/2 -translate-y-1/2"
          onClick={() => move(-1)}
        >
          <ChevronLeftIcon />
        </Button>
      )}
      {ends.on && (
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Later days"
          className="absolute top-1/2 right-0 z-10 translate-x-1/2 -translate-y-1/2"
          onClick={() => move(1)}
        >
          <ChevronRightIcon />
        </Button>
      )}
    </div>
  )
}
