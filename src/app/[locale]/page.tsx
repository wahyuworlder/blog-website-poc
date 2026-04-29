import Link from 'next/link'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { Post } from '../types'

export default async function BlogPage() {
  let posts: Post[] = []

  try {
    const db = getAdminDb()
    const snapshot = await db.collection('posts').get()

    posts = snapshot.docs.map((doc) => {
      const data = doc.data() as Omit<Post, 'id'>

      return {
        id: doc.id,
        ...data,
        slug: data.slug,
      }
    })
  } catch (error) {
    console.error(error)
  }

  return (
    <main style={{ padding: 20 }}>
      <h1>Blog</h1>

      {posts.map((post) => (
        <div key={post.id} style={{ marginBottom: 20 }}>
          <h2>{post.title}</h2>

          <Link href={`/blog/${post.slug}`}>Baca selengkapnya →</Link>
        </div>
      ))}
    </main>
  )
}
