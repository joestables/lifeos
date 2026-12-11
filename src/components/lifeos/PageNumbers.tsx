import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { numbersShown } from '@/lib/pages'

/**
 * A long list's pages (a Recipe's log): Previous, the page numbers, Next.
 * Past seven pages, the first, the last and those either side of the
 * current one, a muted "…" between. `page` counts from 0.
 */
export function PageNumbers({
  page,
  pages,
  onPage,
}: {
  page: number
  pages: number
  onPage: (page: number) => void
}) {
  const shown = numbersShown(page, pages)
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious disabled={page === 0} onClick={() => onPage(page - 1)} />
        </PaginationItem>
        {shown.map((n, i) =>
          n === null ? (
            <PaginationItem key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </PaginationItem>
          ) : (
            <PaginationItem key={n}>
              <PaginationLink isActive={n === page} onClick={() => onPage(n)}>
                {n + 1}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext disabled={page === pages - 1} onClick={() => onPage(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
