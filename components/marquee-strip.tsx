"use client"

import { useEffect, useRef } from "react"

const items = [
  "ارسال رایگان بالای ۲۰۰ هزار تومان",
  "محصولات تازه هر هفته",
  "طعمِ هیجان رو بچش",
  "با مسئولیت بخور (یا نخور!)",
  "تحویل سریع",
  "انرژیِ طعمِ بزرگ",
  "کیفیت تضمینی",
  "تنوع بالای ۱۰۰ محصول",
  "بسته‌بندی مرتب و بهداشتی",
  "مشتری‌های راضی، هر روز بیشتر",
]

const SPEED_PX_PER_SECOND = 90 // هر چی این عدد بزرگ‌تر باشه، نوار سریع‌تر حرکت می‌کنه

function ItemsRow() {
  return (
    <>
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 font-display text-sm font-extrabold tracking-wide sm:text-base">
            {item}
          </span>
          <span className="px-1 text-lg">★</span>
        </span>
      ))}
    </>
  )
}

export function MarqueeStrip() {
  const groupRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const group = groupRef.current
    const track = trackRef.current

    function updateSpeed() {
      if (!group || !track) return
      // این فقط برای سرعت استفاده می‌شه، نه برای فاصله‌ی حرکت
      const duration = group.scrollWidth / SPEED_PX_PER_SECOND
      track.style.setProperty("--marquee-duration", `${duration}s`)
    }

    updateSpeed()
    window.addEventListener("resize", updateSpeed)
    // یه بار بعد از لود کامل فونت‌ها هم دوباره اندازه بگیریم چون سایز متن ممکنه عوض بشه
    document.fonts?.ready?.then(updateSpeed)

    return () => window.removeEventListener("resize", updateSpeed)
  }, [])

  return (
    <div className="relative -rotate-1 w-[120%] -mx-[10%] overflow-hidden bg-primary py-3 text-primary-foreground">
      <div
        ref={trackRef}
        dir="ltr"
        className="marquee-track flex w-max whitespace-nowrap will-change-transform"
      >
        <div ref={groupRef} className="flex items-center">
          <ItemsRow />
        </div>
        <div className="flex items-center" aria-hidden="true">
          <ItemsRow />
        </div>
      </div>

      <style jsx>{`
        .marquee-track {
          animation-name: marquee;
          animation-duration: var(--marquee-duration, 40s);
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          animation-play-state: running;
          animation-delay: 0s;
        }
        @keyframes marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  )
}