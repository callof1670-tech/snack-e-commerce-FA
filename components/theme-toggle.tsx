'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'روشن کردن حالت روز' : 'روشن کردن حالت شب'}
      className="relative flex size-11 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-card-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-secondary hover:shadow-md"
    >
      {/* آیکون خورشید */}
      <Sun
        className={`absolute size-5 text-primary transition-all duration-[350ms] ease-out ${
          mounted && isDark
            ? 'rotate-90 scale-50 opacity-0'
            : 'rotate-0 scale-100 opacity-100'
        }`}
      />
      {/* آیکون ماه */}
      <Moon
        className={`absolute size-5 text-primary transition-all duration-[350ms] ease-out ${
          mounted && isDark
            ? 'rotate-0 scale-100 opacity-100'
            : '-rotate-90 scale-50 opacity-0'
        }`}
      />
    </button>
  )
}