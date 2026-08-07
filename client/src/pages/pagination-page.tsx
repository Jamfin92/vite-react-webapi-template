import { useSearchParams } from 'react-router'
import { Card, CardContent } from '@/components/ui/card'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { useApi } from '@/lib/useApi'

type Package = { name: string; ecosystem: string; description: string }
type PackagePage = {
  items: Package[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export function PaginationPage() {
  // The current page lives in the URL, not in useState: it survives refresh,
  // is shareable, and the back button pages backwards for free.
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  // Changing the page changes the URL passed to useApi; the hook's effect
  // re-runs off its dependency and aborts any stale request. No paging effect.
  const result = useApi<PackagePage>(`/api/packages?page=${page}`)

  // Real hrefs keep these semantically links (middle-click, a11y role); the
  // click handler intercepts normal navigation for the SPA path.
  const goTo = (next: number) => (event: React.MouseEvent) => {
    event.preventDefault()
    setSearchParams({ page: String(next) })
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pagination</h1>
        <p className="text-muted-foreground">
          The server slices the data; the client only ever holds one page. Page number lives in the URL.
        </p>
      </div>

      {result.status === 'error' && (
        <p className="text-destructive">Failed to load packages: {result.error}</p>
      )}

      <div className="grid gap-3 sm:grid-cols-2" aria-busy={result.status === 'loading'}>
        {result.status === 'success' &&
          result.data.items.map((pkg) => (
            <Card key={pkg.name}>
              <CardContent className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold">{pkg.name}</h2>
                  <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                    {pkg.ecosystem}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{pkg.description}</p>
              </CardContent>
            </Card>
          ))}
      </div>

      {result.status === 'success' && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={`?page=${page - 1}`}
                onClick={goTo(page - 1)}
                aria-disabled={page <= 1}
                className={page <= 1 ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
            {Array.from({ length: result.data.totalPages }, (_, i) => i + 1).map((n) => (
              <PaginationItem key={n}>
                <PaginationLink isActive={n === page} href={`?page=${n}`} onClick={goTo(n)}>
                  {n}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={`?page=${page + 1}`}
                onClick={goTo(page + 1)}
                aria-disabled={page >= result.data.totalPages}
                className={page >= result.data.totalPages ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </section>
  )
}
