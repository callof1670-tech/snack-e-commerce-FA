'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LayoutGrid, Search, X } from 'lucide-react'
import type { WPCategory } from '@/lib/wp'
import type { SortKey } from '@/lib/sort'
import { cn } from '@/lib/utils'
import {
  buildProductsUrl,
  countActiveFilters,
  emptyFilters,
  type Filters,
} from '@/lib/filters'
import { CategoryDrawer } from '@/components/products-page/category-drawer'
import { FilterSortRow } from '@/components/products-page/filter-sort-row'
import {
  SearchBlurOverlay,
  SuggestPanel,
  useSearchBox,
} from '@/components/search-suggest'

const fa = (n: number) => n.toLocaleString('fa-IR')

export function ProductsToolbar({
  categories,
  activeSlug,
  activeSort,
  filters,
  title,
  subtitle,
}: {
  categories: WPCategory[]
  activeSlug: string | null
  activeSort: SortKey
  filters: Filters
  title: string
  subtitle: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const url = (next: Filters) =>
    buildProductsUrl({ category: activeSlug, sort: activeSort, filters: next })

  const box = useSearchBox({
    initialValue: filters.q ?? '',
    onSubmitQuery: (q) => {
      startTransition(() => {
        router.push(url({ ...filters, q: q || undefined }), { scroll: false })
      })
    },
  })

  // اگه جستجو از بیرون (مثلاً از کشوی دسته‌ها) عوض شد، کادر هم هماهنگ بشه
  const { setValue, containerRef } = box
  useEffect(() => {
    setValue(filters.q ?? '')
  }, [filters.q, setValue])

  // چسبیدن نوار جستجو زیر هدر موقع اسکرول
  const [stickyTop, setStickyTop] = useState(96)
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const header = document.querySelector('header')
    const update = () => {
      const top = Math.round(
        (header ? header.getBoundingClientRect().bottom : 88) + 8,
      )
      setStickyTop(top)
      const el = containerRef.current
      if (el) setStuck(el.getBoundingClientRect().top <= top + 1)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = header ? new ResizeObserver(update) : null
    if (header && observer) observer.observe(header)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer?.disconnect()
    }
  }, [containerRef])

  // برچسب‌های فیلترهای فعال؛ هر کدوم لینکی داره که فقط همون مورد رو برمی‌داره
  const chips: { label: string; href: string }[] = []

  if (filters.min !== undefined || filters.max !== undefined) {
    const label =
      filters.min !== undefined && filters.max !== undefined
        ? `${fa(filters.min)} تا ${fa(filters.max)} تومان`
        : filters.min !== undefined
          ? `از ${fa(filters.min)} تومان`
          : `تا ${fa(filters.max!)} تومان`
    chips.push({
      label,
      href: url({ ...filters, min: undefined, max: undefined }),
    })
  }

  if (filters.rating !== undefined) {
    chips.push({
      label: `امتیاز ${fa(filters.rating)} به بالا`,
      href: url({ ...filters, rating: undefined }),
    })
  }

  for (const slug of filters.cats) {
    const name = categories.find((c) => c.slug === slug)?.name
    if (!name) continue
    chips.push({
      label: name,
      href: url({ ...filters, cats: filters.cats.filter((s) => s !== slug) }),
    })
  }

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-balance text-2xl font-bold text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg"
        >
          <LayoutGrid className="size-4" />
          دسته‌بندی‌ها
        </button>
      </div>

      {/* Search + live suggestions (با اسکرول زیر هدر می‌چسبه) */}
      <div
        ref={containerRef}
        style={{ top: stickyTop }}
        className="sticky z-[25] mt-6 max-w-xl"
      >
        {/* پس‌زمینه‌ی شیشه‌ای معلق، مثل خود هدر (فقط وقتی چسبیده) */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -inset-1.5 rounded-full bg-background/80 shadow-lg shadow-foreground/5 backdrop-blur-lg transition-all duration-300 ease-out motion-reduce:transition-none',
            stuck
              ? 'translate-y-0 scale-100 opacity-100'
              : '-translate-y-1 scale-95 opacity-0',
          )}
        />

        <form
          onSubmit={(e) => {
            e.preventDefault()
            box.submit()
          }}
          role="search"
          className="group relative flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 shadow-sm transition-all duration-300 ease-out focus-within:border-primary focus-within:shadow-md hover:shadow-md"
        >
          <Search className="size-5 shrink-0 text-muted-foreground transition-colors duration-200 ease-out group-focus-within:text-primary" />
          <input
            ref={box.inputRef}
            type="search"
            {...box.inputProps}
            placeholder="جستجوی محصول..."
            aria-label="جستجوی محصول"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {box.value && (
            <button
              type="button"
              onClick={() => {
                box.setValue('')
                box.inputRef.current?.focus()
                if (filters.q) {
                  startTransition(() => {
                    router.push(url({ ...filters, q: undefined }), {
                      scroll: false,
                    })
                  })
                }
              }}
              aria-label="پاک کردن جستجو"
              className="group/clear flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-out hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4 transition-transform duration-300 ease-out group-hover/clear:rotate-90 motion-reduce:transform-none" />
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            className={`shrink-0 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg active:translate-y-0 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none ${
              isPending ? 'animate-pulse opacity-80' : ''
            }`}
          >
            جستجو
          </button>
        </form>

        <SuggestPanel box={box} />
      </div>
      <SearchBlurOverlay open={box.open} />

      {/* Filter + sort */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <FilterSortRow
          categories={categories}
          activeSlug={activeSlug}
          activeSort={activeSort}
          filters={filters}
        />
      </div>

      {/* Active filters */}
      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.label}
              href={chip.href}
              scroll={false}
              className="flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-sm font-medium text-secondary-foreground transition-colors duration-200 ease-out hover:bg-secondary/70"
            >
              {chip.label}
              <X className="size-3.5 text-muted-foreground" />
            </Link>
          ))}
          {countActiveFilters(filters) > 1 && (
            <Link
              href={url({ ...emptyFilters, q: filters.q })}
              scroll={false}
              className="px-2 py-1.5 text-sm font-medium text-primary hover:underline"
            >
              حذف همه
            </Link>
          )}
        </div>
      )}

      <CategoryDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        categories={categories}
        activeSlug={activeSlug}
      />
    </>
  )
}