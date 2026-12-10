"use client"

import { useEffect } from "react"
import Link from "next/link"
import { RefreshCw, WifiOff } from "lucide-react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main
      dir="rtl"
      className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-4 pb-20 pt-32 text-center"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary">
        <WifiOff className="h-11 w-11" />
      </div >
      <h1 className="font-display text-2xl font-black">یه مشکلی پیش اومد</h1>
      <p className="text-muted-foreground text-pretty">
        ارتباط با فروشگاه برقرار نشد. چند لحظه‌ی دیگر دوباره امتحان کن.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          دوباره امتحان کن
        </button>
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-sm font-bold transition-colors hover:bg-muted"
        >
          صفحه‌ی اصلی
        </Link>
      </div >
    </main>
  )
}
