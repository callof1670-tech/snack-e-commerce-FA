import Link from 'next/link'
import {
  getCategories,
  getProducts,
  getProductsByCategorySlug,
} from '@/lib/wp'
import { parseSort } from '@/lib/sort'
import {
  applyFilters,
  buildProductsUrl,
  countActiveFilters,
  emptyFilters,
  parseFilters,
} from '@/lib/filters'
import { ProductCard } from '@/components/product-card'
import { ProductsToolbar } from '@/components/products-page/products-toolbar'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string
    sort?: string
    min?: string
    max?: string
    rating?: string
    cats?: string
    q?: string
  }>
}) {
  const { category, sort, min, max, rating, cats, q } = await searchParams
  const activeSort = parseSort(sort)

  const categories = await getCategories()
  const activeCategory = categories.find((c) => c.slug === category) ?? null

  // فیلتر دسته‌ها فقط تو صفحه‌ی همه محصولات کار می‌کنه
  const parsed = parseFilters({ min, max, rating, cats, q })
  const filters = {
    ...parsed,
    cats: activeCategory
      ? []
      : parsed.cats.filter((slug) => categories.some((c) => c.slug === slug)),
  }
  const categoryIds = categories
    .filter((c) => filters.cats.includes(c.slug))
    .map((c) => c.id)

  // جستجو و فیلترها روی همین لیست و تو خودِ سایت انجام می‌شه (نه تو ووکامرس)
  const fetched = activeCategory
    ? await getProductsByCategorySlug(activeCategory.slug, activeSort)
    : await getProducts(activeSort, categoryIds)
  const products = applyFilters(fetched, filters)

  const hasFilters = countActiveFilters(filters) > 0
  const hasQuery = !!filters.q
  const count = products.length.toLocaleString('fa-IR')

  const title = hasQuery
    ? `نتایج جستجو برای «${filters.q}»`
    : activeCategory
      ? activeCategory.name
      : 'خوراکی‌های خوشمزه'
  const subtitle =
    hasQuery || activeCategory || hasFilters
      ? `${count} محصول${hasQuery && activeCategory ? ` در ${activeCategory.name}` : ''}`
      : 'بهترین تنقلات و نوشیدنی‌ها را انتخاب کنید'

  return (
    <main className="relative min-h-screen overflow-x-clip">
      {/* Decorative floating blobs */}
      <div
        aria-hidden="true"
        className="animate-float pointer-events-none absolute -right-16 top-24 size-56 rounded-full bg-mint/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        style={{ animationDelay: '2s' }}
        className="animate-float pointer-events-none absolute -left-20 top-1/2 size-64 rounded-full bg-lavender/20 blur-2xl"
      />

      <section className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <ProductsToolbar
          categories={categories}
          activeSlug={activeCategory?.slug ?? null}
          activeSort={activeSort}
          filters={filters}
          title={title}
          subtitle={subtitle}
        />

        {/* Product grid: 2 columns -> 3 columns -> 4 columns */}
        {products.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 min-[880px]:grid-cols-4 sm:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        ) : (
          <div className="mt-16 rounded-3xl border border-border bg-card p-10 text-center text-muted-foreground">
            {hasFilters || hasQuery ? (
              <>
                <p>
                  {hasQuery
                    ? `محصولی برای «${filters.q}» پیدا نشد.`
                    : 'محصولی با این فیلترها پیدا نشد.'}
                </p>
                <Link
                  href={buildProductsUrl({
                    category: activeCategory?.slug ?? null,
                    sort: activeSort,
                    filters: emptyFilters,
                  })}
                  className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  {hasQuery ? 'حذف جستجو و فیلترها' : 'حذف فیلترها'}
                </Link>
              </>
            ) : (
              <p>هنوز محصولی تو این دسته قرار نگرفته.</p>
            )}
          </div>
        )}
      </section>
    </main>
  )
}