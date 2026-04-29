export type Post = {
  id: string

  title: string
  slug: string
  excerpt: string
  coverImageUrl?: string
  coverImageAlt?: string

  //Author
  userId: string
  user?: User

  //Category
  categoryIds: string[]
  categories?: Category[]

  //Content
  content: string
  status: 'published' | 'draft' | 'archived' | 'deleted'

  //Date
  publishedAt: string | null
  createdAt: string | null
  updatedAt: string | null
}

export type User = {
  email: string
  name: string
  bio?: string
  slug?: string
  avatarUrl?: string
}

export type Category = {
  name: string
  slug?: string
}
