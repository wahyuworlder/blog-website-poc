import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/lib/posts'
import CodeBlock from '@/components/CodeBlock'

interface BlogDetailPageProps {
  params: Promise<{
    slug: string
  }>
}

const BlogDetailPage = async ({ params }: BlogDetailPageProps) => {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return (
    <div className="container mx-auto py-12">
      <article className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold">{post.title}</h1>

        {post.excerpt && (
          <p className="mb-6 text-lg text-slate-600">{post.excerpt}</p>
        )}

        {post.coverImageUrl && (
          <img
            src={post.coverImageUrl}
            alt={post.coverImageAlt || post.title}
            className="mb-8 w-full rounded-xl object-cover"
          />
        )}

        <PostContent content={post.content} />
      </article>
    </div>
  )
}

export default BlogDetailPage

const PostContent = ({ content }: { content: string }) => {
  return (
    <div className="prose prose-slate max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeHighlight]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-8 mb-4 text-4xl font-bold">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 mb-3 text-3xl font-semibold">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 mb-3 text-2xl font-medium">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="mb-4 text-lg leading-relaxed">{children}</p>
          ),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          code: ({ inline, className, children, ...props }: any) => {
            if (!inline) {
              return (
                <CodeBlock className={className} {...props}>
                  {String(children).replace(/\n$/, '')}
                </CodeBlock>
              )
            }

            return (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
                {children}
              </code>
            )
          },
          a: ({ children, href }) => (
            <a
              href={href}
              className="text-blue-600 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 list-disc pl-6">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 list-decimal pl-6">{children}</ol>
          ),
          li: ({ children }) => <li className="mb-1">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-slate-300 pl-4 italic text-slate-700">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-slate-300 bg-slate-100 px-4 py-2 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-slate-300 px-4 py-2">{children}</td>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
