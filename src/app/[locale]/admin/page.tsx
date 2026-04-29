'use client'

import '@uiw/react-md-editor/markdown-editor.css'
import '@uiw/react-markdown-preview/markdown.css'
import MDEditor from '@uiw/react-md-editor'
import { Controller, useForm } from 'react-hook-form'
import {
  collection,
  doc,
  getDocs,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { useEffect, useMemo, useState } from 'react'

import { db } from '@/lib/firebase'
import { FormField } from '@/components/Form/FormField'
import { TextInput } from '@/components/Form/TextInput'
import { TextArea } from '@/components/Form/TextArea'
import { Category, Post, User } from '@/app/types'

// ─── Initial Content ───────────────────────────────────────────────────────────

const initialValue = `# Judul Artikel

Tulis konten blog Anda di sini.

## Subjudul

Ini contoh paragraf.

![image](https://wg-blog-website.s3.ap-southeast-1.amazonaws.com/test-image.png)

![image](https://wg-blog-website.s3.ap-southeast-1.amazonaws.com/improver-image.png)

`

function buildCategorySlug(name: string) {
  return slugify(name)
}

// ─── Types ─────────────────────────────────────────────────────────────────────

type PostForm = {
  title: string
  excerpt: string
  categoryIds: string[]
  coverImageUrl: string
  coverImageAlt: string
  content: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
// Title : "Hello World! This is my first blog post."
// Result : "hello-world-this-is-my-first-blog-post"

function generateShortId() {
  return new Date().getTime().toString(36)
}

function buildSlug(title: string) {
  const base = slugify(title)
  const shortId = generateShortId()
  return base ? `${base}-${shortId}` : `post-${shortId}`
}
// Slug: "hello-world-this-is-my-first-blog-post-550e8400"

// ─── Reusable Hook ─────────────────────────────────────────────────────────────

function useCollection<T>(collectionName: string) {
  const [data, setData] = useState<(T & { id: string })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const snapshot = await getDocs(collection(db, collectionName))
        const items = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as (T & { id: string })[]

        setData(items)
      } catch (error) {
        console.error(`Error fetching ${collectionName}`, error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [collectionName])

  return { data, loading }
}

// ─── UI Component ─────────────────────────────────────────────────────────────

function SectionCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="border-b px-5 py-4">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm text-slate-500">{description}</p>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

// ─── Default Form ─────────────────────────────────────────────────────────────

const defaultValues: PostForm = {
  title: '',
  excerpt: '',
  categoryIds: [],
  coverImageUrl:
    'https://wg-blog-website.s3.ap-southeast-1.amazonaws.com/test-image.png',
  coverImageAlt: 'test image',
  content: initialValue,
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BlogCmsEditorPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [categoryList, setCategoryList] = useState<
    (Category & { id: string })[]
  >([])

  const { data: users } = useCollection<User>('users')
  const { data: categories, loading: loadingCategories } =
    useCollection<Category>('categories')

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    getValues,
    control,
    formState: { errors, isValid },
  } = useForm<PostForm>({
    defaultValues,
    mode: 'onChange',
  })

  const title = watch('title')
  const selectedCategoryIds = watch('categoryIds') ?? []

  const slugPreview = useMemo(() => {
    const base = slugify(title || '')
    return base
  }, [title])

  const toggleCategory = (id: string) => {
    const current = getValues('categoryIds') ?? []
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]

    setValue('categoryIds', next, { shouldValidate: true })
  }

  const onSubmit = async (data: PostForm) => {
    try {
      setIsSubmitting(true)

      // const currentEmail = auth.currentUser?.email?.toLowerCase().trim()
      const currentEmail = 'm.ardiansyah@worldergroup.com'

      if (!currentEmail) {
        alert('User belum login')
        return
      }

      const currentUser = users.find(
        (item) => item.email.toLowerCase().trim() === currentEmail
      )

      if (!currentUser) {
        alert('User login tidak ditemukan di collection users')
        return
      }

      const now = new Date().toISOString()

      const slug = buildSlug(data.title)

      const payload: Post = {
        slug,
        id: slug,
        title: data.title.trim(),
        excerpt: data.excerpt.trim(),
        userId: currentUser.email,
        categoryIds: data.categoryIds ?? [],
        coverImageUrl: data.coverImageUrl.trim() || undefined,
        coverImageAlt: data.coverImageAlt.trim() || undefined,
        content: data.content,
        status: 'draft',
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      }

      await setDoc(doc(db, 'posts', slug), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      alert('Post berhasil disimpan')
      reset(defaultValues)
    } catch (error) {
      console.error(error)
      alert('Gagal menyimpan post')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim()

    if (!name) return

    // 🔒 prevent duplicate
    const exists = categoryList.some(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    )

    if (exists) {
      alert('Category sudah ada')
      return
    }

    try {
      setIsAddingCategory(true)

      const id = new Date().getTime().toString()
      const slug = buildCategorySlug(name)

      const newCategory = {
        id,
        name,
        slug,
      }

      await setDoc(doc(db, 'categories', id), newCategory)

      // ✅ update UI tanpa reload
      setCategoryList((prev) => [...prev, newCategory])

      // ✅ auto select category
      setValue('categoryIds', [...(getValues('categoryIds') ?? []), id])

      // reset input
      setNewCategoryName('')
    } catch (error) {
      console.error(error)
      alert('Gagal menambah category')
    } finally {
      setIsAddingCategory(false)
    }
  }

  useEffect(() => {
    setCategoryList(categories)
  }, [categories])

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="text-2xl font-bold">Blog CMS</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <SectionCard title="Post Info">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Title" required error={errors.title?.message}>
                <TextInput
                  {...register('title', {
                    required: 'Wajib diisi',
                    minLength: { value: 10, message: 'Minimal 10 karakter' },
                  })}
                />
              </FormField>

              <FormField label="Slug">
                <TextInput value={slugPreview} readOnly />
              </FormField>
            </div>

            <FormField label="Excerpt" required error={errors.excerpt?.message}>
              <TextArea
                {...register('excerpt', {
                  required: 'Wajib diisi',
                })}
              />
            </FormField>

            <FormField label="Cover Image URL">
              <TextInput {...register('coverImageUrl')} />
            </FormField>

            <FormField label="Cover Image Alt">
              <TextInput {...register('coverImageAlt')} />
            </FormField>
          </SectionCard>

          {/* <SectionCard
            title="Kategori"
            description="Category ID menggunakan name category"
          >
            {loadingCategories ? (
              'Loading...'
            ) : (
              <div className="grid gap-2">
                {categories.map((category) => (
                  <label key={category.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedCategoryIds.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            )}
          </SectionCard> */}
          <SectionCard
            title="Kategori"
            description="Pilih atau tambah kategori"
          >
            {loadingCategories ? (
              'Loading...'
            ) : (
              <>
                <div className="grid gap-2">
                  {categoryList.map((category) => (
                    <label
                      key={category.id}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategoryIds.includes(category.id)}
                        onChange={() => toggleCategory(category.id)}
                      />
                      <span>{category.name}</span>
                    </label>
                  ))}
                </div>

                {/* ➕ Add Category */}
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Tambah kategori baru"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="border px-2 py-1 rounded w-full"
                  />

                  <button
                    type="button"
                    onClick={handleAddCategory}
                    disabled={isAddingCategory}
                    className="bg-black text-white px-3 py-1 rounded"
                  >
                    {isAddingCategory ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </>
            )}
          </SectionCard>

          <SectionCard title="Content">
            <Controller
              name="content"
              control={control}
              rules={{
                required: 'Content required',
                validate: (value) =>
                  value.trim().length > 50 || 'Content too short',
              }}
              render={({ field }) => (
                <MDEditor
                  value={field.value}
                  onChange={(value) => field.onChange(value || '')}
                  height={500}
                />
              )}
            />
            {errors.content?.message && (
              <p className="mt-2 text-sm text-red-500">
                {errors.content.message}
              </p>
            )}
          </SectionCard>

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </main>
  )
}
