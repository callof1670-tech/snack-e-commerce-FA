"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Check, Minus, Plus, Star, Trash2 } from "lucide-react"
import { accentBg, accentSolid, packSizeAccent, formatPrice, type Product } from "@/lib/products"
import { useCart } from "@/components/cart"
import { productHref } from "@/lib/links"
import { cn } from "@/lib/utils"
import { CARD_BODY, CARD_BORDER } from "@/lib/card-style"

const badgeStyles: Record<NonNullable<Product["badge"]>, string> = {
  پرفروش: "bg-primary text-primary-foreground",
  جدید: "bg-blue text-blue-foreground",
  محدود: "bg-pink text-pink-foreground",
}

const linkFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"

// عددهای انگلیسی رو فارسی می‌کنه (مثلاً "24 عددی" می‌شه "۲۴ عددی")
const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])

export function ProductCard({
  product,
  compact = false,
}: {
  product: Product
  compact?: boolean
}) {
  const { lines, add, remove, setQty } = useCart()
  const [added, setAdded] = useState(false)
  const qty = lines.find((l) => l.product.id === product.id)?.qty ?? 0

  const onAdd = () => {
    add(product)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }

  const href = productHref(product.id)
  const hasDiscount = !!product.regularPrice && product.regularPrice > product.price

  return (
    <div
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl",
        CARD_BODY,
        CARD_BORDER,
      )}
    >
      {/* برچسب‌ها فقط نمایشی‌ان و لمس رو می‌ذارن بره روی لینک عکس.
          فاصله‌شون از گوشه به اندازه‌ایه که زیر گوشه‌ی گرد کارت نرن */}
      {product.badge && (
        <span
          className={cn(
            "pointer-events-none absolute z-10 rounded-full font-black uppercase tracking-wide",
            compact ? "left-3 top-3 px-2 py-0.5 text-[10px]" : "left-4 top-4 px-3 py-1 text-xs",
            badgeStyles[product.badge],
          )}
        >
          {product.badge}
        </span>
      )}

      {product.packSize && (
        <span
          className={cn(
            "pointer-events-none absolute z-10 rounded-full font-black",
            compact ? "right-3 top-3 px-2 py-0.5 text-[10px]" : "right-4 top-4 px-3 py-1 text-xs",
            accentSolid[packSizeAccent(product)],
          )}
        >
          {faDigits(product.packSize)}
        </span>
      )}

      {/* عکس (لینک به صفحه‌ی محصول) — پس‌زمینه‌ی همه‌ی کارت‌ها یک رنگ ثابته (سفید)
          و یه خط جداکننده‌ی ملایم از بدنه‌ی کارت جداش می‌کنه */}
      <Link
        href={href}
        className={cn(
          "relative flex items-center justify-center border-b bg-white",
          CARD_BORDER,
          linkFocus,
          compact ? "px-3 pb-3 pt-10" : "p-6 pt-12",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          loading={compact ? "lazy" : undefined}
          className={cn(
            "w-full object-contain transition-transform duration-500 group-hover:scale-110",
            compact ? "aspect-square" : "h-40",
          )}
        />
      </Link>

      <div className={cn("flex flex-1 flex-col", compact ? "p-3" : "p-5")}>
        {/* امتیاز، اسم و توضیح (لینک به صفحه‌ی محصول) */}
        <Link href={href} className={cn("flex flex-1 flex-col rounded-lg", linkFocus)}>
          {/* اگه هنوز نظری نیست، ستاره نشون نمی‌دیم (جاش رو خالی نگه می‌داریم تا کارت‌ها هم‌تراز بمونن) */}
          {product.rating > 0 ? (
            <div className={cn("mb-1 flex items-center gap-1", compact ? "text-xs" : "text-sm")}>
              <Star className={cn("fill-yellow text-yellow", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
              <span className="font-bold">{product.rating.toLocaleString("fa-IR")}</span>
            </div>
          ) : (
            <div aria-hidden="true" className={cn("mb-1", compact ? "h-4" : "h-5")} />
          )}

          <h3
            className={cn(
              "font-display font-extrabold",
              compact ? "line-clamp-2 min-h-10 text-sm leading-5" : "text-lg leading-tight",
            )}
          >
            {product.name}
          </h3>

          {!compact && (
            <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground text-pretty">
              {product.description}
            </p>
          )}
        </Link>

        <div
          className={cn(
            compact
              ? "mt-auto flex flex-col gap-2 pt-3"
              : "mt-4 flex items-center justify-between gap-3",
          )}
        >
          {/* قیمت (لینک به صفحه‌ی محصول) */}
          <Link href={href} className={cn("flex flex-col rounded-lg", linkFocus)}>
            {compact ? (
              <span className="h-4 text-xs font-medium leading-4 text-muted-foreground line-through">
                {hasDiscount ? formatPrice(product.regularPrice!) : ""}
              </span>
            ) : (
              hasDiscount && (
                <span className="text-xs font-medium text-muted-foreground line-through sm:text-sm">
                  {formatPrice(product.regularPrice!)}
                </span>
              )
            )}
            <span
              className={cn(
                "font-display font-black",
                compact ? "text-sm min-[400px]:text-base sm:text-lg" : "text-xl",
              )}
            >
              {formatPrice(product.price)}
            </span>
          </Link>

          {/* دکمه‌ها بیرون از لینک‌ها هستن و هیچ لایه‌ای روشون نیست */}
          {added ? (
            <button
              type="button"
              disabled
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-full text-sm font-bold text-primary-foreground transition-all duration-300",
                compact ? "h-10 w-full" : "h-11 px-4",
                accentBg[product.accent],
              )}
            >
              <Check className="h-4 w-4" />
              <span>اضافه شد</span>
            </button>
          ) : qty > 0 ? (
            <div
              className={cn(
                "flex items-center justify-between gap-2 rounded-full border border-primary bg-background px-2 text-foreground",
                compact ? "h-10 w-full" : "h-11",
              )}
            >
              <button
                type="button"
                onClick={() => add(product)}
                aria-label={`افزودن یک عدد دیگر از ${product.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-primary/10"
              >
                <Plus className="h-4 w-4" />
              </button>
              <span className="min-w-[1.5rem] text-center text-sm font-bold tabular-nums">
                {qty.toLocaleString("fa-IR")}
              </span>
              {qty === 1 ? (
                <button
                  type="button"
                  onClick={() => remove(product.id)}
                  aria-label={`حذف ${product.name} از سبد`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setQty(product.id, qty - 1)}
                  aria-label={`کم کردن یک عدد از ${product.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-primary/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onAdd}
              aria-label={`افزودن ${product.name} به سبد`}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-full bg-foreground text-sm font-bold text-primary-foreground transition-all duration-300 hover:scale-105 active:scale-95",
                compact ? "h-10 w-full" : "h-11 px-4",
              )}
            >
              <Plus className="h-4 w-4" />
              <span>افزودن</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}