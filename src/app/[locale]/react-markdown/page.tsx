import { Post } from '@/app/types'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'

export default async function Page() {
  const docRef = getAdminDb().collection('posts').doc('g94qbxjgl6u3my')
  const snap = await docRef.get()

  if (!snap.exists) return notFound()

  const post = snap.data() as Post
  console.log('post', post)
  return (
    <div className="prose prose-xl max-w-none">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="bg-red-500">{children}</h1>,
          p: ({ children }) => <p className="text-blue-500">{children}</p>,
        }}
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeHighlight]}
      >
        {post.content}
      </ReactMarkdown>
    </div>
  )
}
