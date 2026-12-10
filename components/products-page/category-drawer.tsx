'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { LayoutGrid, X } from 'lucide-react'
import type { WPCategory } from '@/lib/wp'

export function CategoryDrawer({
  open,
  onOpenChange,
  categories,
  activeSlug,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: WPCategory[]
  activeSlug: string | null
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [open])

  const linkClass = (active: boolean) =>
    `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-medium transition-colors duration-200 ease-out hover:bg-secondary hover:text-primary ${
      active ? 'bg-secondary text-primary' : 'text-card-foreground'
    }`

  return (
    <>
      {/* Overlay */}
      <div
        aria-hidden={!open}
        onClick={() => onOpenChange(false)}
        className={`fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Panel slides from the right (RTL) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="دسته‌بندی‌ها"
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col rounded-l-3xl bg-card shadow-lg transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-card-foreground">
            <LayoutGrid className="size-5 text-primary" />
            دسته‌بندی‌ها
          </h2>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="بستن"
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-out hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 overflow-y-auto p-4">
          <Link
            href="/products"
            onClick={() => onOpenChange(false)}
            className={linkClass(activeSlug === null)}
          >
            همه محصولات
          </Link>

          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              onClick={() => onOpenChange(false)}
              className={linkClass(activeSlug === category.slug)}
            >
              <span>{category.name}</span>
              <span className="text-xs text-muted-foreground">
                {category.count.toLocaleString('fa-IR')}
              </span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  )
}