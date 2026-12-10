'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Check, SlidersHorizontal, Star, X } from 'lucide-react'
import type { WPCategory } from '@/lib/wp'
import { sortOptions, type SortKey } from '@/lib/sort'
import {
  buildProductsUrl,
  countActiveFilters,
  emptyFilters,
  toEnglishDigits,
  type Filters,
} from '@/lib/filters'

export function FilterSortRow({
  categories,
  activeSlug,
  activeSort,
  filters,
}: {
  categories: WPCategory[]
  activeSlug: string | null
  activeSort: SortKey
  filters: Filters
}) {
  const router = useRouter()
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)
  const sortRef = useRef<HTMLDivElement>(null)

  const activeLabel =
    sortOptions.find((o) => o.key === activeSort)?.label ?? sortOptions[0].label
  const activeCount = countActiveFilters(filters)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function goTo(sort: SortKey, nextFilters: Filters) {
    router.push(
      buildProductsUrl({ category: activeSlug, sort, filters: nextFilters }),
      { scroll: false },
    )
  }

  return (
    <div className="flex items-center gap-3">
      {/* Filter button */}
      <button
        type="button"
        onClick={() => setFilterOpen(true)}
        className="flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-card-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md"
      >
        <SlidersHorizontal className="size-4 text-primary" />
        فیلتر
        {activeCount > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {activeCount.toLocaleString('fa-IR')}
          </span>
        )}
      </button>

      {/* Sort dropdown */}
      <div ref={sortRef} className="relative">
        <button
          type="button"
          onClick={() => setSortOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={sortOpen}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-card-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="text-muted-foreground">مرتب‌سازی:</span>
          {activeLabel}
          <ChevronDown
            className={`size-4 text-muted-foreground transition-transform duration-200 ease-out ${
              sortOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          role="listbox"
          className={`absolute left-0 top-full z-30 mt-2 w-52 origin-top overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-lg transition-all duration-200 ease-out ${
            sortOpen
              ? 'scale-100 opacity-100'
              : 'pointer-events-none scale-95 opacity-0'
          }`}
        >
          {sortOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              role="option"
              aria-selected={activeSort === option.key}
              onClick={() => {
                setSortOpen(false)
                goTo(option.key, filters)
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 ease-out hover:bg-secondary ${
                activeSort === option.key
                  ? 'font-semibold text-primary'
                  : 'text-card-foreground'
              }`}
            >
              {option.label}
              {activeSort === option.key && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      <FilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        categories={categories}
        showCategories={activeSlug === null}
        initial={filters}
        onApply={(next) => {
          setFilterOpen(false)
          goTo(activeSort, { ...next, q: filters.q })
        }}
        onClear={() => {
          setFilterOpen(false)
          goTo(activeSort, { ...emptyFilters, q: filters.q })
        }}
      />
    </div>
  )
}

const digitsOnly = (v: string) => toEnglishDigits(v).replace(/\D/g, '')
const showPrice = (raw: string) =>
  raw ? Number(raw).toLocaleString('fa-IR') : ''

function chipClass(active: boolean) {
  return `flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ease-out ${
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border bg-card text-card-foreground hover:bg-secondary'
  }`
}

function FilterModal({
  open,
  onClose,
  categories,
  showCategories,
  initial,
  onApply,
  onClear,
}: {
  open: boolean
  onClose: () => void
  categories: WPCategory[]
  showCategories: boolean
  initial: Filters
  onApply: (filters: Filters) => void
  onClear: () => void
}) {
  const [minRaw, setMinRaw] = useState('')
  const [maxRaw, setMaxRaw] = useState('')
  const [rating, setRating] = useState<number | undefined>(undefined)
  const [hoverRating, setHoverRating] = useState<number | undefined>(undefined)
  const [cats, setCats] = useState<string[]>([])

  // هر بار پنجره باز شد، مقدارها از فیلترهای فعلی پر می‌شن
  useEffect(() => {
    if (open) {
      setMinRaw(initial.min !== undefined ? String(initial.min) : '')
      setMaxRaw(initial.max !== undefined ? String(initial.max) : '')
      setRating(initial.rating)
      setHoverRating(undefined)
      setCats(initial.cats)
    }
  }, [open, initial])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [open])

  function toggleCat(slug: string) {
    setCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    )
  }

  function apply() {
    let min = minRaw ? Number(minRaw) : undefined
    let max = maxRaw ? Number(maxRaw) : undefined
    if (min !== undefined && max !== undefined && min > max) {
      ;[min, max] = [max, min]
    }
    onApply({ min, max, rating, cats: showCategories ? cats : [] })
  }

  const shownStars = hoverRating ?? rating ?? 0

  return (
    <>
      <div
        aria-hidden={!open}
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="فیلترها"
        className={`fixed z-50 flex max-h-[88vh] flex-col bg-card shadow-lg transition-all duration-300 ease-out inset-x-0 bottom-0 rounded-t-3xl sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-md sm:rounded-3xl ${
          open
            ? 'translate-y-0 opacity-100 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:scale-100'
            : 'pointer-events-none translate-y-full opacity-0 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:scale-95'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-bold text-card-foreground">فیلترها</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-out hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Price */}
          <div>
            <span className="text-sm font-semibold text-card-foreground">
              محدوده قیمت (تومان)
            </span>
            <div className="mt-3 flex items-center gap-3">
              <label className="flex flex-1 items-center gap-2 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary">
                <span className="text-sm text-muted-foreground">از</span>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="۰"
                  value={showPrice(minRaw)}
                  onChange={(e) => setMinRaw(digitsOnly(e.target.value))}
                  className="w-full bg-transparent text-left text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
              <label className="flex flex-1 items-center gap-2 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary">
                <span className="text-sm text-muted-foreground">تا</span>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="بدون سقف"
                  value={showPrice(maxRaw)}
                  onChange={(e) => setMaxRaw(digitsOnly(e.target.value))}
                  className="w-full bg-transparent text-left text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
            </div>
          </div>

          {/* Categories (فقط تو صفحه‌ی همه محصولات) */}
          {showCategories && (
            <div className="mt-7">
              <span className="text-sm font-semibold text-card-foreground">
                دسته‌بندی
              </span>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={cats.includes(category.slug)}
                    onClick={() => toggleCat(category.slug)}
                    className={chipClass(cats.includes(category.slug))}
                  >
                    {cats.includes(category.slug) && <Check className="size-4" />}
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Rating */}
          <div className="mt-7">
            <span className="text-sm font-semibold text-card-foreground">
              حداقل امتیاز
            </span>
            <div className="mt-3 flex items-center gap-3">
              <div
                className="flex gap-1"
                onMouseLeave={() => setHoverRating(undefined)}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`امتیاز ${n.toLocaleString('fa-IR')} به بالا`}
                    aria-pressed={rating === n}
                    onMouseEnter={() => setHoverRating(n)}
                    onClick={() => {
                      setRating(rating === n ? undefined : n)
                      setHoverRating(undefined)
                    }}
                    className="rounded-full p-0.5 transition-transform duration-150 ease-out hover:scale-110"
                  >
                    <Star
                      className={`size-7 transition-colors duration-150 ${
                        n <= shownStars
                          ? 'fill-yellow text-yellow'
                          : 'fill-secondary text-border'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {rating !== undefined && (
                <span className="text-sm font-medium text-card-foreground">
                  {rating.toLocaleString('fa-IR')} به بالا
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t border-border p-4">
          <button
            type="button"
            onClick={apply}
            className="flex-1 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md"
          >
            اعمال فیلتر
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-card-foreground transition-colors duration-200 ease-out hover:bg-secondary"
          >
            حذف فیلترها
          </button>
        </div>
      </div>
    </>
  )
}