import type { Product } from "@/lib/products"
import { DEFAULT_SORT, type SortKey } from "@/lib/sort"

export type Filters = {
  min?: number
  max?: number
  rating?: number
  cats: string[]
  q?: string
}

export const emptyFilters: Filters = { cats: [] }

// تبدیل ارقام فارسی و عربی به انگلیسی
export function toEnglishDigits(input: string) {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
}

// یکسان‌سازی حروف عربی و فارسی (ي ← ی ، ك ← ک) و حذف فاصله‌های اضافه
export function normalizeQuery(input?: string): string | undefined {
  if (!input) return undefined
  const cleaned = input
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim()
  return cleaned ? cleaned.slice(0, 100) : undefined
}

// یکسان‌سازی کامل متن برای مقایسه: ی/ک عربی، نیم‌فاصله، اعراب، ارقام، حروف بزرگ
export function normalizeForMatch(input: string) {
  return toEnglishDigits(input)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "") // اعراب
    .replace(/[\u200c\u200d\u200e\u200f]/g, "") // نیم‌فاصله و نشانه‌های جهت
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

function parsePrice(value?: string): number | undefined {
  if (!value) return undefined
  const n = Number(toEnglishDigits(value).replace(/\D/g, ""))
  return n > 0 ? n : undefined
}

// خوندن فیلترها از آدرس
export function parseFilters(params: {
  min?: string
  max?: string
  rating?: string
  cats?: string
  q?: string
}): Filters {
  const rating = Number(params.rating)
  return {
    min: parsePrice(params.min),
    max: parsePrice(params.max),
    rating: rating >= 1 && rating <= 5 ? rating : undefined,
    cats: params.cats ? params.cats.split(",").filter(Boolean) : [],
    q: normalizeQuery(params.q),
  }
}

// اعمال جستجو، فیلتر قیمت و امتیاز روی محصولات
// جستجو فقط روی «اسم محصول» انجام می‌شه (نه توضیحات)
export function applyFilters(products: Product[], f: Filters): Product[] {
  const words = f.q ? normalizeForMatch(f.q).split(" ").filter(Boolean) : []

  return products.filter((p) => {
    if (f.min !== undefined && p.price < f.min) return false
    if (f.max !== undefined && p.price > f.max) return false
    if (f.rating !== undefined && p.rating < f.rating) return false

    if (words.length > 0) {
      const haystack = normalizeForMatch(p.name)
      if (!words.every((w) => haystack.includes(w))) return false
    }

    return true
  })
}

// ساختن آدرس صفحه‌ی محصولات از روی دسته، مرتب‌سازی و فیلترها
export function buildProductsUrl({
  category,
  sort,
  filters,
}: {
  category: string | null
  sort: SortKey
  filters: Filters
}) {
  const params = new URLSearchParams()
  if (category) params.set("category", category)
  if (filters.q) params.set("q", filters.q)
  if (sort !== DEFAULT_SORT) params.set("sort", sort)
  if (filters.min !== undefined) params.set("min", String(filters.min))
  if (filters.max !== undefined) params.set("max", String(filters.max))
  if (filters.rating !== undefined) params.set("rating", String(filters.rating))
  if (!category && filters.cats.length) params.set("cats", filters.cats.join(","))
  const qs = params.toString()
  return qs ? `/products?${qs}` : "/products"
}

// تعداد فیلترهای فعال (جستجو جزو فیلترها شمرده نمی‌شه)
export function countActiveFilters(f: Filters) {
  return (
    (f.min !== undefined || f.max !== undefined ? 1 : 0) +
    (f.rating !== undefined ? 1 : 0) +
    f.cats.length
  )
}