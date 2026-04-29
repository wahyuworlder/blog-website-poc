import { Post } from '@/app/types'
import { getAdminDb } from './firebaseAdmin'
import {
  collection,
  DocumentData,
  documentId,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from 'firebase/firestore'
import { db } from './firebase'

export const getAllPosts = async (): Promise<Post[]> => {
  const snapshot = await getAdminDb().collection('posts').get()

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Post, 'id'>
    return {
      id: doc.id,
      ...data,
    }
  })
}

export const getPostById = async (id: string) => {
  const docRef = getAdminDb().collection('posts').doc(id)
  const snap = await docRef.get()

  if (!snap.exists) return null

  return { id: snap.id, ...snap.data() }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const snapshot = await getAdminDb()
    .collection('posts')
    .where('slug', '==', slug)
    .limit(1)
    .get()

  if (snapshot.empty) {
    return null
  }

  return snapshot.docs[0].data() as Post
}

const POSTS_COLLECTION = 'posts'
const PAGE_SIZE = 10

type GetPaginatedPostsParams = {
  page?: number
  pageSize?: number
}

type GetPaginatedPostsResult = {
  posts: Post[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export async function getPaginatedPosts(
  params: GetPaginatedPostsParams = {}
): Promise<GetPaginatedPostsResult> {
  const page = Math.max(1, params.page ?? 1)
  const pageSize = Math.max(1, params.pageSize ?? PAGE_SIZE)

  const postsRef = collection(db, POSTS_COLLECTION)

  // Base query:
  // - createdAt desc untuk urutan terbaru
  // - documentId desc sebagai tie-breaker supaya urutannya stabil
  const baseQuery = query(
    postsRef,
    orderBy('createdAt', 'desc'),
    orderBy(documentId(), 'desc')
  )

  // Total count untuk pagination UI
  const countSnapshot = await getCountFromServer(postsRef)
  const totalCount = countSnapshot.data().count
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  // Clamp supaya page tidak melebihi total page
  const safePage = Math.min(page, totalPages)

  let lastVisible: QueryDocumentSnapshot<DocumentData, DocumentData> | undefined

  // Lompat cursor sampai sebelum halaman yang diminta
  for (let currentPage = 1; currentPage < safePage; currentPage++) {
    const cursorQuery = lastVisible
      ? query(baseQuery, startAfter(lastVisible), limit(pageSize))
      : query(baseQuery, limit(pageSize))

    const cursorSnapshot = await getDocs(cursorQuery)

    if (cursorSnapshot.empty) {
      return {
        posts: [],
        page: safePage,
        pageSize,
        totalCount,
        totalPages,
        hasNextPage: false,
        hasPrevPage: safePage > 1,
      }
    }

    lastVisible = cursorSnapshot.docs[cursorSnapshot.docs.length - 1]
  }

  // Ambil halaman target
  const pageQuery = lastVisible
    ? query(baseQuery, startAfter(lastVisible), limit(pageSize))
    : query(baseQuery, limit(pageSize))

  const pageSnapshot = await getDocs(pageQuery)

  const posts = pageSnapshot.docs.map((doc) => doc.data() as Post)

  return {
    posts,
    page: safePage,
    pageSize,
    totalCount,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  }
}
