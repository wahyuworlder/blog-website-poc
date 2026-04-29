import Link from 'next/link'
import { getPaginatedPosts } from '@/lib/posts'

type BlogPageProps = {
  searchParams?: Promise<{
    page?: string
  }>
}

const BlogPage = async ({ searchParams }: BlogPageProps) => {
  const resolvedSearchParams = await searchParams
  const currentPage = Number(resolvedSearchParams?.page ?? '1')

  const { posts, page, totalPages, hasNextPage, hasPrevPage } =
    await getPaginatedPosts({
      page: Number.isNaN(currentPage) ? 1 : currentPage,
      pageSize: 10,
    })

  console.log('BlogPage - posts:', posts)

  return (
    <div className="container mx-auto py-12">
      <h1 className="mb-8 text-4xl font-bold">Blog</h1>

      <p className="mb-6 text-gray-500">
        Page {page} — Display {posts.length} posts.
      </p>

      {posts.length > 0 ? (
        <>
          <div className="space-y-6">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/en/blog/${post.slug}`}
                className="block rounded-lg border p-4 hover:bg-gray-50"
              >
                <h2 className="text-2xl font-semibold">{post.title}</h2>
                <p className="mt-2 text-gray-600">
                  {post.excerpt ?? 'No excerpt available.'}
                </p>

                <span className="mt-3 inline-block text-sm font-medium text-blue-600">
                  Baca selengkapnya →
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-3">
            {hasPrevPage ? (
              <Link
                href={`/en/blog?page=${page - 1}`}
                className="rounded border px-4 py-2 hover:bg-gray-50"
              >
                ← Previous
              </Link>
            ) : (
              <span className="rounded border px-4 py-2 text-gray-400">
                ← Previous
              </span>
            )}

            <span className="text-sm text-gray-600">
              Page {page} of {totalPages}
            </span>

            {hasNextPage ? (
              <Link
                href={`/en/blog?page=${page + 1}`}
                className="rounded border px-4 py-2 hover:bg-gray-50"
              >
                Next →
              </Link>
            ) : (
              <span className="rounded border px-4 py-2 text-gray-400">
                Next →
              </span>
            )}
          </div>
        </>
      ) : (
        <p className="text-gray-600">Belum ada post yang tersedia.</p>
      )}
    </div>
  )
}

export default BlogPage
