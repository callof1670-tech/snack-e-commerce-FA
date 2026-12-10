"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import Link from "next/link"
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"
import { formatPrice, type Product } from "@/lib/products"
import { CARD_BODY, CARD_BORDER } from "@/lib/card-style"
import { productHref } from "@/lib/links"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { siteConfig } from "@/lib/site-config"
import { usePathname } from "next/navigation"

type CartLine = { product: Product; qty: number }

type CartContextValue = {
  lines: CartLine[]
  count: number
  total: number
  add: (product: Product) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  open: () => void
}

// کلید ذخیره‌ی سبد در مرورگر
const STORAGE_KEY = "khoshmaze-cart"

// فقط ردیف‌های سالم از حافظه خوانده می‌شن (اگه داده خراب بود، نادیده گرفته می‌شه)
function isValidLine(l: any): l is CartLine {
  return (
    l &&
    typeof l.qty === "number" &&
    l.qty > 0 &&
    l.product &&
    typeof l.product.id === "string" &&
    typeof l.product.price === "number"
  )
}

const CartContext = createContext<CartContextValue | null>(null)

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [loaded, setLoaded] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [pulse, setPulse] = useState(false)
  const pathname = usePathname()

  // ۱) موقع باز شدن سایت، سبد ذخیره‌شده رو از مرورگر می‌خونه
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setLines(parsed.filter(isValidLine))
      }
    } catch {}
    setLoaded(true)
  }, [])

  // ۲) هر تغییری تو سبد، تو مرورگر ذخیره می‌شه (بعد از خوندن اولیه)
  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {}
  }, [lines, loaded])

  // ۳) وقتی سبد بازه، اسکرول صفحه‌ی پشتش قفل می‌شه (تا با اسکرول روی پنل، صفحه‌ی پشت بالا نره)
  //    و کلید Esc سبد رو می‌بنده. با بسته شدن سبد، همه‌چیز به حالت قبل برمی‌گرده
  useEffect(() => {
    if (!isOpen) return

    const html = document.documentElement
    const body = document.body
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    const prevGutter = html.style.getPropertyValue("scrollbar-gutter")

    html.style.overflow = "hidden"
    body.style.overflow = "hidden"
    // جای نوار اسکرول رو نگه می‌داره تا با قفل شدن، ظاهر صفحه کنار نپره
    html.style.setProperty("scrollbar-gutter", "stable")

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    window.addEventListener("keydown", onKey)

    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
      if (prevGutter) html.style.setProperty("scrollbar-gutter", prevGutter)
      else html.style.removeProperty("scrollbar-gutter")
      window.removeEventListener("keydown", onKey)
    }
  }, [isOpen])

  const add = useCallback((product: Product) => {
    setLines((prev) => {
      const found = prev.find((l) => l.product.id === product.id)
      if (found) {
        return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l))
      }
      return [...prev, { product, qty: 1 }]
    })
    setPulse(true)
    window.setTimeout(() => setPulse(false), 450)
  }, [])

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.product.id !== id))
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.product.id === id ? { ...l, qty: Math.max(0, qty) } : l))
        .filter((l) => l.qty > 0),
    )
  }, [])

  const count = useMemo(() => lines.reduce((n, l) => n + l.qty, 0), [lines])
  const total = useMemo(() => lines.reduce((n, l) => n + l.qty * l.product.price, 0), [lines])

  const value = useMemo(
    () => ({ lines, count, total, add, remove, setQty, open: () => setIsOpen(true) }),
    [lines, count, total, add, remove, setQty],
  )

  return (
    <CartContext.Provider value={value}>
      {children}

      {/* دکمه‌ی گرد شناور سبد — فقط موبایل (تو دسکتاپ دکمه‌ی سبد هدر کافیه) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`باز کردن سبد، ${count.toLocaleString("fa-IR")} مورد`}
        className={cn(
          "fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-4 text-primary-foreground shadow-xl shadow-primary/30 transition-transform duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95 md:hidden",
          pulse && "animate-wiggle",
          pathname.startsWith("/product/") && "hidden",
        )}
      >
        <ShoppingBag className="h-5 w-5" />
        <span className="text-sm font-bold tabular-nums">{count.toLocaleString("fa-IR")}</span>
      </button>

      {/* Overlay (touch-none: حرکت انگشت روش صفحه‌ی پشت رو نمی‌کشه) */}
      <div
        onClick={() => setIsOpen(false)}
        aria-hidden={!isOpen}
        className={cn(
          "fixed inset-0 z-50 touch-none bg-foreground/40 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Panel
          ارتفاعش h-[100dvh] ـه: یعنی دقیقاً به اندازه‌ی بخشی از صفحه که تو موبایل دیده می‌شه
          (با نوار آدرس مرورگر هماهنگ می‌شه)، پس جمع کل و دکمه‌ی تسویه زیر نوار مرورگر نمی‌رن */}
      <aside
        role="dialog"
        aria-label="سبد خرید"
        aria-modal={isOpen}
        className={cn(
          "fixed left-0 top-0 z-50 flex h-[100dvh] w-full max-w-md flex-col bg-background shadow-2xl transition-transform duration-400 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex shrink-0 touch-none items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-xl font-extrabold">{siteConfig.cart.panelTitle}</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="بستن سبد"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* فقط همین قسمت (لیست محصولات) اسکرول می‌شه */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="h-9 w-9 text-muted-foreground" />
              </div>
              <p className="font-display text-lg font-bold">{siteConfig.cart.emptyTitle}</p>
              <p className="text-sm text-muted-foreground">برو یه چیزِ خوشمزه بردار!</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {lines.map((line) => {
                const href = productHref(line.product.id)
                return (
                  <li
                    key={line.product.id}
                    className={cn(
                      "flex gap-4 rounded-2xl border p-3 shadow-sm",
                      CARD_BODY,
                      CARD_BORDER,
                    )}
                  >
                    {/* عکس (لینک به صفحه‌ی محصول): قاب سفید ثابت با بوردر ملایم، مثل کارت‌های محصول */}
                    <Link
                      href={href}
                      onClick={() => setIsOpen(false)}
                      aria-label={line.product.name}
                      className={cn(
                        "flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        CARD_BORDER,
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={line.product.image || "/placeholder.svg"}
                        alt={line.product.name}
                        className="h-full w-full object-contain p-1"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        {/* اسم (لینک به صفحه‌ی محصول) */}
                        <Link
                          href={href}
                          onClick={() => setIsOpen(false)}
                          className="font-display text-sm font-bold leading-tight transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          {line.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(line.product.id)}
                          aria-label={`حذف ${line.product.name}`}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full border border-border">
                          <button
                            type="button"
                            onClick={() => setQty(line.product.id, line.qty - 1)}
                            aria-label="کاهش تعداد"
                            className="rounded-full p-1.5 transition-colors hover:bg-muted"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold tabular-nums">
                            {line.qty.toLocaleString("fa-IR")}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(line.product.id, line.qty + 1)}
                            aria-label="افزایش تعداد"
                            className="rounded-full p-1.5 transition-colors hover:bg-muted"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="font-display text-sm font-extrabold">
                          {formatPrice(line.qty * line.product.price)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* جمع کل و دکمه‌ی تسویه: همیشه پایین پنل می‌مونن (با فاصله‌ی امن برای آیفون‌های بدون دکمه) */}
        {lines.length > 0 && (
          <div className="shrink-0 touch-none border-t border-border px-6 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{siteConfig.cart.totalLabel}</span>
              <span className="font-display text-2xl font-extrabold">{formatPrice(total)}</span>
            </div>
            <Button size="lg" className="w-full rounded-full text-base font-bold">
              {siteConfig.cart.checkoutButton}
            </Button>
          </div>
        )}
      </aside>
    </CartContext.Provider>
  )
}