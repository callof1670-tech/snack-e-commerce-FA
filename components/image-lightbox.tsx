"use client"

import { useEffect } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

export type ImageLightboxProps = {
  open: boolean
  images: string[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
  alt?: string
}

export default function ImageLightbox({
  open,
  images,
  index,
  onIndexChange,
  onClose,
  alt = "",
}: ImageLightboxProps) {
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + images.length) % images.length)
      if (e.key === "ArrowRight") onIndexChange((index + 1) % images.length)
    }
    window.addEventListener("keydown", onKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open, index, images.length, onClose, onIndexChange])

  if (!open) return null

  const goPrev = () => onIndexChange((index - 1 + images.length) % images.length)
  const goNext = () => onIndexChange((index + 1) % images.length)

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <style>{`@keyframes lightboxFade{from{opacity:0;transform:scale(0.98)}to{opacity:1;transform:none}}`}</style>

      {/* نوار بالا */}
      <div className="flex items-center justify-between px-4 py-4 text-sm text-white/70">
        <span>
          {index + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* تصویر اصلی و دکمه‌ها */}
      <div className="relative flex flex-1 items-center justify-center px-16">
        <button
          type="button"
          onClick={goPrev}
          aria-label="تصویر قبلی"
          className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <img
          key={index}
          src={images[index]}
          alt={alt}
          style={{ animation: "lightboxFade 300ms ease-out" }}
          className="max-h-[70vh] max-w-full select-none object-contain"
        />

        <button
          type="button"
          onClick={goNext}
          aria-label="تصویر بعدی"
          className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* لیست تصاویر پایین */}
      <div className="flex justify-center gap-2 overflow-x-auto px-4 pb-6 pt-4">
        {images.map((src, i) => (
          <button
            key={src + i}
            type="button"
            aria-label={`تصویر ${i + 1}`}
            onClick={() => onIndexChange(i)}
            className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white/5 transition-colors duration-200 ${
              i === index ? "border-white" : "border-transparent hover:border-white/40"
            }`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}