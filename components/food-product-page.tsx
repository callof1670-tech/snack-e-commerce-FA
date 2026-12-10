"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Check, ChevronLeft, Heart, Minus, Plus, ShoppingBag, Star, ZoomIn } from "lucide-react"
import ImageLightbox from "@/components/image-lightbox"
import { useCart } from "@/components/cart"
import { useWishlist } from "@/lib/wishlist"
import { CARD_BODY, CARD_BORDER } from "@/lib/card-style"
import type { Accent, Product } from "@/lib/products"
import { cn } from "@/lib/utils"

export type FoodProductData = {
  name: string
  tagline?: string
  price: string
  oldPrice?: string
  rating: number
  reviewCount: string
  inStock: boolean
  description: string
  images: string[]
  tabs: { title: string; items: string[] }[]
  related?: { id: string; name: string; price: string; image: string }[]
  // رنگ پس‌زمینه‌ی ملایم پشت عکس (دیگه استفاده نمی‌شه، ولی نگهش می‌داریم)
  accent?: Accent
  // محصول کامل برای سبد خرید و علاقه‌مندی
  item: Product
}

// عددهای انگلیسی رو فارسی می‌کنه (مثلاً "24 عددی" می‌شه "۲۴ عددی")
const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])

export default function FoodProductPage({ product }: { product: FoodProductData }) {
  const images = product.images.length > 0 ? product.images : ["/placeholder.svg"]
  const tabs = product.tabs ?? []

  const { add } = useCart()
  const { has, toggle } = useWishlist()
  const wishlisted = has(product.item.id)

  const [activeImage, setActiveImage] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  const currentTab = tabs[activeTab]

  // درصد تخفیف (از قیمت اصلی و قیمت فعلی خودِ محصول حساب می‌شه)
  const { price: nowPrice, regularPrice } = product.item
  const discountPercent =
    regularPrice && regularPrice > nowPrice
      ? Math.round((1 - nowPrice / regularPrice) * 100)
      : 0

  // نوار ثابت خرید موبایل: وقتی ردیف اصلی دکمه‌ی خرید دیده نمی‌شه، نوار پایین صفحه میاد
  const buyRef = useRef<HTMLDivElement>(null)
  const [showBar, setShowBar] = useState(false)
  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setShowBar(!entry.isIntersecting),
      { threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // به تعداد انتخاب‌شده به سبد اضافه می‌کند
  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) add(product.item)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }

  const addLabel = added ? (
    <>
      <Check className="h-4 w-4" />
      اضافه شد
    </>
  ) : (
    <>
      <ShoppingBag className="h-4 w-4" />
      افزودن به سبد خرید
    </>
  )

  return (
    <div dir="rtl" className="min-h-screen text-foreground">
      <style>{`
        @keyframes foodFadeSlide{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .food-fade{animation:foodFadeSlide 350ms ease-out}
        @media (prefers-reduced-motion: reduce){.food-fade{animation:none}}
      `}</style>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* مسیر صفحه */}
        <nav
          aria-label="مسیر صفحه"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-foreground">
            خانه
          </Link>
          <ChevronLeft className="h-4 w-4 shrink-0" />
          <Link href="/products" className="transition-colors hover:text-foreground">
            همه‌ی محصولات
          </Link>
          <ChevronLeft className="h-4 w-4 shrink-0" />
          <span className="line-clamp-1 font-semibold text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* گالری تصاویر */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="بزرگ‌نمایی تصویر"
              className={cn(
                "group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-3xl border bg-white",
                CARD_BORDER,
              )}
            >
              <img
                src={images[activeImage]}
                alt={product.name}
                className="h-full w-full object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors duration-200 group-hover:bg-background">
                <ZoomIn className="size-5" />
              </span>
            </button>

            <div className="flex flex-wrap justify-center gap-2.5">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  aria-label={`تصویر ${(i + 1).toLocaleString("fa-IR")}`}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "size-16 overflow-hidden rounded-lg border-2 bg-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    activeImage === i
                      ? "border-primary"
                      : "border-black/10 opacity-70 hover:opacity-100 dark:border-white/15",
                  )}
                >
                  <img src={src} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          </div>

          {/* اطلاعات محصول */}
          <div className="space-y-6">
            <div className="space-y-3">
              <span
                className={cn(
                  "inline-block rounded-full px-3 py-1 text-xs font-bold",
                  product.inStock
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {product.inStock ? "موجود در انبار" : "ناموجود"}
              </span>
              <h1 className="font-display text-2xl font-black leading-snug tracking-tight text-balance sm:text-3xl">
                {product.name}
              </h1>
              {product.tagline && (
                <p className="text-sm text-muted-foreground">{faDigits(product.tagline)}</p>
              )}
            </div>

            {/* امتیاز: اگه هنوز نظری نیست، به‌جای ستاره‌ی خالی یه متن ساده نشون می‌دیم */}
            {product.rating > 0 ? (
              <div className="flex items-center gap-2 text-sm">
                <span className="font-bold">
                  {product.rating.toLocaleString("fa-IR")}
                </span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={cn(
                        "h-4 w-4",
                        n <= Math.round(product.rating)
                          ? "fill-yellow text-yellow"
                          : "fill-secondary text-border",
                      )}
                    />
                  ))}
                </div>
                <span className="text-muted-foreground">
                  ({faDigits(product.reviewCount)})
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">هنوز نظری ثبت نشده</p>
            )}

            {/* قیمت + قیمت قبلی + درصد تخفیف */}
            <div className="flex flex-wrap items-end gap-3">
              <p className="font-display text-3xl font-black">{product.price}</p>
              {product.oldPrice && (
                <p className="pb-1 text-base font-medium text-muted-foreground line-through">
                  {product.oldPrice}
                </p>
              )}
              {discountPercent > 0 && (
                <span className="mb-1.5 rounded-full bg-primary px-2.5 py-1 text-xs font-black text-primary-foreground">
                  {discountPercent.toLocaleString("fa-IR")}٪ تخفیف
                </span>
              )}
            </div>

            <p className="text-pretty leading-8 text-muted-foreground">
              {product.description}
            </p>

            {/* تعداد و خرید */}
            <div ref={buyRef} className="flex items-center gap-3">
              <div className="flex h-12 items-center rounded-full border border-border bg-background px-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="افزایش تعداد"
                  className="flex size-9 items-center justify-center rounded-full transition-colors duration-200 hover:bg-primary/10"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">
                  {quantity.toLocaleString("fa-IR")}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="flex size-9 items-center justify-center rounded-full transition-colors duration-200 hover:bg-primary/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock || added}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm motion-reduce:transform-none"
              >
                {addLabel}
              </button>

              <button
                type="button"
                onClick={() => toggle(product.item)}
                aria-label={wishlisted ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}
                aria-pressed={wishlisted}
                className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:text-primary hover:shadow-md"
              >
                <Heart
                  className={cn(
                    "h-5 w-5 transition-colors duration-200",
                    wishlisted && "fill-primary stroke-primary",
                  )}
                />
              </button>
            </div>

            {/* تب‌ها */}
            {tabs.length > 0 && currentTab && (
              <div>
                <div
                  role="tablist"
                  className="flex gap-6 overflow-x-auto border-b border-border"
                >
                  {tabs.map((tab, i) => {
                    const isActive = activeTab === i
                    return (
                      <button
                        key={tab.title}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(i)}
                        className={cn(
                          "relative whitespace-nowrap pb-3 text-sm font-bold transition-colors duration-200",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {tab.title}
                        <span
                          className={cn(
                            "absolute inset-x-0 -bottom-px h-0.5 origin-right rounded-full bg-primary transition-transform duration-300",
                            isActive ? "scale-x-100" : "scale-x-0",
                          )}
                        />
                      </button>
                    )
                  })}
                </div>

                <ul
                  key={activeTab}
                  role="tabpanel"
                  className="food-fade mt-5 space-y-2.5 text-sm leading-7 text-muted-foreground"
                >
                  {currentTab.items.map((item, i) => (
                    <li key={item + i} className="flex items-start gap-2.5">
                      <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* محصولات مرتبط — همون ظاهر کارت‌های بقیه‌ی سایت */}
        {product.related && product.related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-6 font-display text-2xl font-black tracking-tight">
              شاید این را هم دوست داشته باشید
            </h2>
            <div className="grid grid-cols-2 gap-3 min-[880px]:grid-cols-4 sm:gap-4">
              {product.related.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-3xl border shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl",
                    CARD_BODY,
                    CARD_BORDER,
                  )}
                >
                  <div
                    className={cn(
                      "flex aspect-square items-center justify-center overflow-hidden border-b bg-white p-3",
                      CARD_BORDER,
                    )}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5">
                      {item.name}
                    </h3>
                    <p className="mt-1 font-display text-base font-black text-primary">
                      {item.price}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* نوار ثابت خرید (فقط موبایل): وقتی دکمه‌ی اصلی خرید از صفحه بیرون رفت، پایین صفحه میاد */}
      <div
        aria-hidden={!showBar}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-lg transition-transform duration-300 md:hidden",
          showBar ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="flex min-w-0 flex-col">
            {product.oldPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {product.oldPrice}
              </span>
            )}
            <span className="font-display text-lg font-black leading-tight">
              {product.price}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock || added}
            tabIndex={showBar ? 0 : -1}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addLabel}
          </button>
        </div>
      </div>

      <ImageLightbox
        open={lightboxOpen}
        images={images}
        index={activeImage}
        onIndexChange={setActiveImage}
        onClose={() => setLightboxOpen(false)}
        alt={product.name}
      />
    </div>
  )
}