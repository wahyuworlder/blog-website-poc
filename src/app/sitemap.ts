import { MetadataRoute } from 'next'
import { getAdminDb } from '@/lib/firebaseAdmin'
import { BASE_URL } from '@/config'
import { DEFAULT_LOCALE } from './constants'

const locales = ['en', 'id'] as const

type SitemapPost = {
  slug?: string
  createdAt?: string | null
  updatedAt?: string | null
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = getAdminDb()
  const baseUrl = BASE_URL.replace(/\/$/, '')

  const snapshot = await db.collection('posts').get()

  const posts = snapshot.docs
    .map((doc) => {
      const data = doc.data() as SitemapPost

      return {
        slug: data.slug || doc.id,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      }
    })
    .filter((post) => !!post.slug)

  const staticPages: MetadataRoute.Sitemap = locales.flatMap((locale) => [
    {
      url: `${baseUrl}/${locale}`,
      lastModified: new Date(),
      alternates: {
        languages: Object.fromEntries(
          locales.map((altLocale) => [altLocale, `${baseUrl}/${altLocale}`])
        ),
      },
    },
    {
      url: `${baseUrl}/${locale}/blog`,
      lastModified: new Date(),
      alternates: {
        languages: Object.fromEntries(
          locales.map((altLocale) => [
            altLocale,
            `${baseUrl}/${altLocale}/blog`,
          ])
        ),
      },
    },
  ])

  const blogPages: MetadataRoute.Sitemap = posts.map((post) => {
    const slug = post.slug as string

    return {
      url: `${baseUrl}/${DEFAULT_LOCALE}/blog/${slug}`,
      lastModified: post.updatedAt
        ? new Date(post.updatedAt)
        : post.createdAt
          ? new Date(post.createdAt)
          : new Date(),
      alternates: {
        languages: Object.fromEntries(
          locales.map((locale) => [locale, `${baseUrl}/${locale}/blog/${slug}`])
        ),
      },
    }
  })

  return [...staticPages, ...blogPages]
}
