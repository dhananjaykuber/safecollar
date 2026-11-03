import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { filtersHref, type Filters } from '@/lib/pet-filters';

type PetPaginationProps = {
  filters: Filters;
  page: number;
  totalPages: number;
};

/**
 * Page numbers to show: the first, the last, and the pages around the current
 * one, with gaps as null. E.g. page 5 of 10 → 1 … 4 5 6 … 10.
 */
function pageRange(page: number, totalPages: number): (number | null)[] {
  const pages: (number | null)[] = [];

  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) {
      pages.push(p);
    } else if (pages.at(-1) !== null) {
      pages.push(null);
    }
  }

  return pages;
}

/** Page links for Lost & Found that keep the current filters. */
export function PetPagination({
  filters,
  page,
  totalPages,
}: PetPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <Pagination>
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={filtersHref(filters, page - 1)} />
          </PaginationItem>
        )}

        {pageRange(page, totalPages).map((p, i) => (
          <PaginationItem key={p ?? `gap-${i}`}>
            {p === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={filtersHref(filters, p)}
                isActive={p === page}
              >
                {p}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {page < totalPages && (
          <PaginationItem>
            <PaginationNext href={filtersHref(filters, page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}
