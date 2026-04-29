import Link from 'next/link'

interface Props {
  currentPage: number
  totalPages: number
  locale: string
}

export default function Pagination({ currentPage, totalPages, locale }: Props) {
  const hasPrev = currentPage > 1
  const hasNext = currentPage < totalPages

  const getPageNumbers = () => {
    const delta = 2
    const pages: (number | '...')[] = []

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i)
      } else if (
        i === currentPage - delta - 1 ||
        i === currentPage + delta + 1
      ) {
        pages.push('...')
      }
    }

    return pages
  }

  return (
    <nav className="flex gap-2 items-center">
      {hasPrev ? (
        <Link href={`/${locale}/pagination?page=${currentPage - 1}`}>
          ← Prev
        </Link>
      ) : (
        <span>← Prev</span>
      )}

      {getPageNumbers().map((page, index) =>
        page === '...' ? (
          <span key={index}>...</span>
        ) : (
          <Link
            key={page}
            href={`/${locale}/pagination?page=${page}`}
            className={page === currentPage ? 'font-bold' : ''}
          >
            {page}
          </Link>
        )
      )}

      {hasNext ? (
        <Link href={`/${locale}/pagination?page=${currentPage + 1}`}>
          Next →
        </Link>
      ) : (
        <span>Next →</span>
      )}
    </nav>
  )
}
