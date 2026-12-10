'use server'

import { getCategories, getProducts } from '@/lib/wp'
import { applyFilters, normalizeForMatch, normalizeQuery } from '@/lib/filters'

const MAX_PRODUCTS = 5
const MAX_CATEGORIES = 2

type SuggestPayload = {
  products: { id: string; name: string; price: number; image: string }[]
  categories: { slug: string; name: string }[]
  total: number
}

// پیشنهادهای جستجو؛ از همون لیست کش‌شده‌ی محصولات استفاده می‌کنه، پس به ووکامرس فشار نمیاد
export async function searchSuggestions(rawQuery: string): Promise<SuggestPayload> {
  const q = normalizeQuery(typeof rawQuery === 'string' ? rawQuery : undefined)
  if (!q) return { products: [], categories: [], total: 0 }

  const [all, categories] = await Promise.all([getProducts(), getCategories()])

  const matched = applyFilters(all, { cats: [], q })
  const products = matched.slice(0, MAX_PRODUCTS).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    image: p.image,
  }))

  const words = normalizeForMatch(q).split(' ').filter(Boolean)
  const matchedCategories = categories
    .filter((c) => {
      const name = normalizeForMatch(c.name)
      return words.every((w) => name.includes(w))
    })
    .slice(0, MAX_CATEGORIES)
    .map((c) => ({ slug: c.slug, name: c.name }))

  return { products, categories: matchedCategories, total: matched.length }
}