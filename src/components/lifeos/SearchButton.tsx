import { SearchIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

/** Search's button: a glass circle, with / in its Tooltip on a computer. */
export function SearchButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label="Search"
            className={className}
            onClick={onClick}
          />
        }
      >
        <SearchIcon />
      </TooltipTrigger>
      <TooltipContent>
        Search <Kbd>/</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
