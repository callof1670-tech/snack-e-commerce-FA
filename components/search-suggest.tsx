'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Clock, LayoutGrid, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatPrice } from '@/lib/products'
import { productHref } from '@/lib/links'
import { searchSuggestions } from '@/lib/search-actions'

// چند میلی‌ثانیه بعد از آخرین حرفی که کاربر تایپ کرد، پیشنهادها بیان
// (کمتر = سریع‌تر، بیشتر = با صبر بیشتر)
const DEBOUNCE_MS = 500

export type SuggestProduct = {
  id: string
  name: string
  price: number
  image: string
}
export type SuggestCategory = { slug: string; name: string }

type SuggestResult = {
  products: SuggestProduct[]
  categories: SuggestCategory[]
  total: number
}

type RecentItem = { kind: 'recent'; key: string; text: string }
type CategoryItem = { kind: 'category'; key: string; text: string; href: string }
type ProductItem = {
  kind: 'product'
  key: string
  product: SuggestProduct
  href: string
}
type AllItem = { kind: 'all'; key: string; text: string }
export type SuggestItem = RecentItem | CategoryItem | ProductItem | AllItem

const EMPTY: SuggestResult = { products: [], categories: [], total: 0 }

// ───────── جستجوهای اخیر (فقط تو مرورگر خودِ کاربر ذخیره می‌شه) ─────────

const RECENT_KEY = 'recent-searches'
const MAX_RECENT = 5

function readRecent(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed
          .filter((s): s is string => typeof s === 'string')
          .slice(0, MAX_RECENT)
      : []
  } catch {
    return []
  }
}

function writeRecent(list: string[]) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch {
    /* اگه ذخیره‌سازی در دسترس نبود، مشکلی نیست */
  }
}

// ───────── منطق مشترک نوار جستجو (برای صفحه‌ی محصولات و هدر) ─────────

export function useSearchBox({
  initialValue,
  onSubmitQuery,
}: {
  initialValue: string
  onSubmitQuery: (q: string) => void
}) {
  const router = useRouter()
  const listId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [value, setValue] = useState(initialValue)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [result, setResult] = useState<SuggestResult>(EMPTY)
  const [settledFor, setSettledFor] = useState('')
  const [fetching, setFetching] = useState(false)
  const [recent, setRecent] = useState<string[]>([])

  const query = value.trim()
  // یعنی نتیجه‌ی همین عبارتی که الان تو کادره آماده‌ست
  const settled = query !== '' && settledFor === query
  const hasResults = result.products.length + result.categories.length > 0

  // گرفتن پیشنهادها: فقط وقتی کاربر برای لحظه‌ای تایپ رو متوقف کنه
  useEffect(() => {
    setFetching(false)
    if (!open || !query) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setFetching(true)
      try {
        const data = await searchSuggestions(query)
        if (cancelled) return
        setResult(data)
        setSettledFor(query)
      } catch {
        if (cancelled) return
        setResult(EMPTY)
        setSettledFor(query)
      } finally {
        if (!cancelled) setFetching(false)
      }
    }, DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      cancelled = true
    }
  }, [open, query])

  // هر بار نوار باز شد، جستجوهای اخیر تازه خونده بشه
  useEffect(() => {
    if (open) setRecent(readRecent())
  }, [open])

  // کلیک بیرون از نوار = بستن پیشنهادها
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // لیست ردیف‌هایی که تو پنل نشون داده می‌شن
  const items: SuggestItem[] = []
  if (!query) {
    for (const text of recent) {
      items.push({ kind: 'recent', key: `r-${text}`, text })
    }
  } else if (settled) {
    for (const c of result.categories) {
      items.push({
        kind: 'category',
        key: `c-${c.slug}`,
        text: c.name,
        href: `/products?category=${encodeURIComponent(c.slug)}`,
      })
    }
    for (const p of result.products) {
      items.push({
        kind: 'product',
        key: `p-${p.id}`,
        product: p,
        href: productHref(p.id),
      })
    }
    if (result.total > 0) {
      items.push({ kind: 'all', key: 'all', text: query })
    }
  }

  // وقتی کاربر داره تایپ می‌کنه، پنل بسته می‌مونه تا مکث کنه
  const panelOpen = open && (query ? settled || fetching : items.length > 0)

  function close() {
    setOpen(false)
    setActiveIndex(-1)
  }

  function submit(q?: string) {
    const text = (q ?? value).trim()
    if (text) {
      const next = [text, ...readRecent().filter((s) => s !== text)].slice(
        0,
        MAX_RECENT,
      )
      writeRecent(next)
      setRecent(next)
    }
    if (q !== undefined) setValue(q)
    close()
    inputRef.current?.blur()
    onSubmitQuery(text)
  }

  function select(item: SuggestItem) {
    if (item.kind === 'recent' || item.kind === 'all') {
      submit(item.text)
      return
    }
    close()
    inputRef.current?.blur()
    router.push(item.href)
  }

  function removeRecent(text: string) {
    const next = readRecent().filter((s) => s !== text)
    writeRecent(next)
    setRecent(next)
  }

  function clearRecent() {
    writeRecent([])
    setRecent([])
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value)
    setSettledFor('')
    setOpen(true)
    setActiveIndex(-1)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      close()
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (items.length === 0) return
      e.preventDefault()
      setOpen(true)
      const down = e.key === 'ArrowDown'
      setActiveIndex((prev) =>
        down
          ? (prev + 1) % items.length
          : prev <= 0
            ? items.length - 1
            : prev - 1,
      )
      return
    }
    if (e.key === 'Enter' && open && activeIndex >= 0 && items[activeIndex]) {
      e.preventDefault()
      select(items[activeIndex])
    }
  }

  const inputProps = {
    value,
    onChange,
    onFocus: () => setOpen(true),
    onClick: () => setOpen(true),
    onKeyDown,
    role: 'combobox' as const,
    'aria-expanded': panelOpen,
    'aria-controls': listId,
    'aria-autocomplete': 'list' as const,
    'aria-activedescendant':
      activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined,
    autoComplete: 'off',
    maxLength: 100,
  }

  return {
    containerRef,
    inputRef,
    inputProps,
    value,
    setValue,
    open,
    setOpen,
    panelOpen,
    items,
    activeIndex,
    setActiveIndex,
    query,
    settled,
    hasResults,
    total: result.total,
    listId,
    submit,
    select,
    removeRecent,
    clearRecent,
  }
}

export type SearchBox = ReturnType<typeof useSearchBox>

// ───────── بلور خیلی کم پشت نوار جستجو ─────────
// برای کمتر یا بیشتر کردنش، عدد backdrop-blur-[1px] رو عوض کن

export function SearchBlurOverlay({ open }: { open: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'fixed inset-0 z-20 bg-foreground/5 backdrop-blur-[1px] transition-opacity duration-300 ease-out motion-reduce:transition-none',
        open ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    />
  )
}

// ───────── پنل پیشنهادها ─────────

const rowClass = (active: boolean) =>
  cn(
    'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition-colors duration-150 ease-out',
    active ? 'bg-secondary' : 'hover:bg-secondary/70',
  )

const groupTitle =
  'px-3 pb-1 pt-2 text-xs font-semibold text-muted-foreground'

export function SuggestPanel({ box }: { box: SearchBox }) {
  const {
    items,
    activeIndex,
    setActiveIndex,
    query,
    settled,
    hasResults,
    total,
    listId,
  } = box

  const panelRef = useRef<HTMLDivElement>(null)
  const byMouse = useRef(false)

  const optionId = (i: number) => `${listId}-opt-${i}`

  // با حرکت موس فقط ردیف فعال عوض می‌شه و پنل اسکرول نمی‌خوره
  const hover = (i: number) => {
    if (i !== activeIndex) byMouse.current = true
    setActiveIndex(i)
  }

  // با دکمه‌های جهت، پنل خودکار اسکرول می‌شه تا ردیف فعال همیشه دیده بشه
  useEffect(() => {
    if (byMouse.current) {
      byMouse.current = false
      return
    }
    const panel = panelRef.current
    if (!panel || activeIndex < 0) return

    // ردیف اول: برگرد بالا تا عنوان گروه هم دیده بشه
    if (activeIndex === 0) {
      panel.scrollTop = 0
      return
    }

    const el = document.getElementById(`${listId}-opt-${activeIndex}`)
    if (!el) return
    const p = panel.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const gap = 8
    if (r.top < p.top + gap) {
      panel.scrollTop -= p.top + gap - r.top
    } else if (r.bottom > p.bottom - gap) {
      panel.scrollTop += r.bottom - (p.bottom - gap)
    }
  }, [activeIndex, listId])

  const recentItems = items.filter((i): i is RecentItem => i.kind === 'recent')
  const categoryItems = items.filter(
    (i): i is CategoryItem => i.kind === 'category',
  )
  const productItems = items.filter(
    (i): i is ProductItem => i.kind === 'product',
  )
  const allItem = items.find((i): i is AllItem => i.kind === 'all')

  return (
    <div
      ref={panelRef}
      id={listId}
      role="listbox"
      aria-label="پیشنهادهای جستجو"
      className={cn(
        'absolute inset-x-0 top-full z-40 mt-2 max-h-[min(70vh,26rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-card shadow-lg transition-all duration-200 ease-out motion-reduce:transition-none',
        box.panelOpen
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-1 opacity-0',
      )}
    >
      {!query ? (
        // ── جستجوهای اخیر ──
        <div>
          <div className="flex items-center justify-between px-5 pb-1 pt-3">
            <span className="text-xs font-semibold text-muted-foreground">
              جستجوهای اخیر
            </span>
            <button
              type="button"
              onClick={box.clearRecent}
              className="text-xs font-medium text-primary hover:underline"
            >
              پاک کردن همه
            </button>
          </div>
          <ul className="p-2">
            {recentItems.map((item) => {
              const i = items.indexOf(item)
              return (
                <li
                  key={item.key}
                  role="presentation"
                  className="flex items-center gap-1"
                >
                  <button
                    type="button"
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => hover(i)}
                    onClick={() => box.select(item)}
                    className={cn(rowClass(i === activeIndex), 'flex-1')}
                  >
                    <Clock className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate text-sm text-card-foreground">
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="حذف از جستجوهای اخیر"
                    onClick={() => box.removeRecent(item.text)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-out hover:bg-secondary hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        // ── پیشنهادها (بعد از مکث کاربر) ──
        <div className="p-2">
          {!settled && (
            <div className="space-y-2 p-1" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-12 animate-pulse rounded-2xl bg-secondary"
                />
              ))}
            </div>
          )}

          {settled && !hasResults && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-card-foreground">
                نتیجه‌ای برای «{query}» پیدا نشد
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                املای کلمه رو بررسی کن یا عبارت کوتاه‌تری بنویس.
              </p>
            </div>
          )}

          {categoryItems.length > 0 && (
            <div>
              <p className={groupTitle}>دسته‌بندی‌ها</p>
              {categoryItems.map((item) => {
                const i = items.indexOf(item)
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => hover(i)}
                    onClick={() => box.setOpen(false)}
                    className={rowClass(i === activeIndex)}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                      <LayoutGrid className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-card-foreground">
                      جستجو در دسته‌ی <b className="font-bold">{item.text}</b>
                    </span>
                  </Link>
                )
              })}
            </div>
          )}

          {productItems.length > 0 && (
            <div>
              <p className={groupTitle}>محصولات</p>
              {productItems.map((item) => {
                const i = items.indexOf(item)
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => hover(i)}
                    onClick={() => box.setOpen(false)}
                    className={rowClass(i === activeIndex)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.image || '/placeholder.svg'}
                      alt=""
                      className="size-12 shrink-0 rounded-xl bg-secondary object-contain p-1"
                    />
                    <span className="min-w-0 flex-1 text-start">
                      <span className="line-clamp-1 block text-sm font-semibold text-card-foreground">
                        {item.product.name}
                      </span>
                      <span className="mt-0.5 block text-sm font-bold text-primary">
                        {formatPrice(item.product.price)}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          )}

          {allItem && (
            <div className="mt-1 border-t border-border pt-1">
              {(() => {
                const i = items.indexOf(allItem)
                return (
                  <button
                    type="button"
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => hover(i)}
                    onClick={() => box.select(allItem)}
                    className={rowClass(i === activeIndex)}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Search className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-card-foreground">
                      مشاهده‌ی همه‌ی {total.toLocaleString('fa-IR')} نتیجه برای «
                      {allItem.text}»
                    </span>
                    <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                )
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  )
}