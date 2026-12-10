import Link from "next/link"
import { SearchX } from "lucide-react"

export default function NotFound() {
  return (
    <main
      dir="rtl"
      className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-4 pb-20 pt-32 text-center"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary">
        <SearchX className="h-11 w-11" />
      </div >
      <p className="font-display text-6xl font-black tracking-tight text-primary">۴۰۴</p>
      <h1 className="font-display text-2xl font-black">این صفحه پیدا نشد</h1>
      <p className="text-muted-foreground text-pretty">
        شاید آدرس اشتباه نوشته شده یا این محصول دیگر موجود نیست.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
        >
          صفحه‌ی اصلی
        </Link>
        <Link
          href="/products"
          className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-sm font-bold transition-colors hover:bg-muted"
        >
          دیدن محصولات
        </Link>
      </div >
    </main>
  )
}
