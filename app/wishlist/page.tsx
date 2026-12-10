"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import { useWishlist } from "@/lib/wishlist"

export default function WishlistPage() {
  const { items, remove } = useWishlist()

  // تا مرورگر لیست ذخیره‌شده را نخوانده، چیزی نشان نمی‌دهیم (جلوگیری از پیام اشتباه «خالیه»)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <main dir="rtl" className="mx-auto min-h-screen max-w-6xl px-4 pb-20 pt-32 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Heart className="h-6 w-6 fill-primary" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-black tracking-tight">علاقه‌مندی‌ها</h1>
          {mounted && items.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {items.length.toLocaleString("fa-IR")} محصول
            </p>
          )}
        </div>
      </div>

      {mounted && items.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-card py-20 text-center ring-1 ring-border/60">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <Heart className="h-9 w-9 text-muted-foreground" />
          </div>
          <p className="font-display text-lg font-bold">هنوز چیزی انتخاب نکرده‌ای</p>
          <p className="text-sm text-muted-foreground">
            روی قلب صفحه‌ی هر محصول بزن تا اینجا ذخیره بشه.
          </p>
          <Link
            href="/products"
            className="mt-2 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
          >
            دیدن محصولات
          </Link>
        </div>
      )}

      {mounted && items.length > 0 && (
        <div className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 min-[880px]:grid-cols-4 sm:gap-4">
          {items.map((product) => (
            <div key={product.id} className="flex flex-col gap-2">
              <div className="flex-1">
                <ProductCard product={product} compact />
              </div>
              <button
                type="button"
                onClick={() => remove(product.id)}
                className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-border text-xs font-bold text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
              >
                <Heart className="h-3.5 w-3.5" />
                حذف از علاقه‌مندی‌ها
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}