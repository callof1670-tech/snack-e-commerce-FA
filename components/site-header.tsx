"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, LayoutGrid, LogIn, Menu, Search, ShoppingBag, User, X } from "lucide-react"
import { useCart } from "@/components/cart"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"
import { usePathname, useRouter } from "next/navigation"
import { siteConfig } from "@/lib/site-config"
import {
  SearchBlurOverlay,
  SuggestPanel,
  useSearchBox,
} from "@/components/search-suggest"

const links = [
  { label: "دسته بندی‌ها", href: "#categories" },
  { label: "پرفروش‌ها", href: "#bestsellers" },
  { label: "داستان ما", href: "#story" },
]

// ─────────────────────────────────────────────

const SEARCH_INLINE_FROM_PX = 952

// دکمه‌ی جستجو (فقط متن)
function SearchSubmitButton({ tabIndex }: { tabIndex?: number }) {
  return (
    <button
      type="submit"
      tabIndex={tabIndex}
      aria-label="جستجو"
      className="flex h-full shrink-0 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg active:translate-y-0 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none"
    >
      جستجو
    </button>
  )
}

export function SiteHeader() {
  const isLoggedIn = false
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === "/"
  const isWishlist = pathname === "/wishlist"
  const isProducts = pathname.startsWith("/products")
  // تو صفحه‌ی محصولات و دسته‌ها، نوار جستجوی خودِ صفحه استفاده می‌شه
  const hideHeaderSearch = isProducts
  const { count, open } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [isWide, setIsWide] = useState(false)

  function goSearch(q: string) {
    if (!q) return
    router.push(`/products?q=${encodeURIComponent(q)}`)
    setSearchOpen(false)
    setMenuOpen(false)
  }

  // یکی برای نوار دسکتاپ و یکی برای نوار موبایل (فقط یکی‌شون دیده می‌شه)
  const desktopBox = useSearchBox({ initialValue: "", onSubmitQuery: goSearch })
  const mobileBox = useSearchBox({ initialValue: "", onSubmitQuery: goSearch })
  const {
    setValue: setDesktopValue,
    setOpen: setDesktopOpen,
    inputRef: desktopInputRef,
  } = desktopBox
  const {
    setValue: setMobileValue,
    setOpen: setMobileOpen,
    inputRef: mobileInputRef,
  } = mobileBox

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${SEARCH_INLINE_FROM_PX}px)`)
    setIsWide(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setIsWide(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  // وقتی نوار جستجو باز شد، فوکوس بره روی اینپوتی که دیده می‌شه
  useEffect(() => {
    if (searchOpen) {
      ;(isWide ? desktopInputRef : mobileInputRef).current?.focus()
    }
  }, [searchOpen, isWide, desktopInputRef, mobileInputRef])

  // وقتی نوار جستجو بسته شد، پیشنهادها هم بسته بشن
  useEffect(() => {
    if (!searchOpen) {
      setDesktopOpen(false)
      setMobileOpen(false)
      desktopInputRef.current?.blur()
      mobileInputRef.current?.blur()
    }
  }, [searchOpen, setDesktopOpen, setMobileOpen, desktopInputRef, mobileInputRef])

  // با عوض شدن صفحه، نوار جستجو و منو بسته و کادر جستجو خالی بشه
  useEffect(() => {
    setSearchOpen(false)
    setMenuOpen(false)
    setDesktopValue("")
    setMobileValue("")
  }, [pathname, setDesktopValue, setMobileValue])

  return (
    <>
      {/* بلور خیلی کم پشت صفحه (زیر هدر قرار می‌گیره، پس هدر واضح می‌مونه) */}
      <SearchBlurOverlay open={desktopBox.open || mobileBox.open} />

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-30 transition-all duration-300",
          scrolled ? "py-2" : "py-4",
        )}
      >
        <div className="mx-auto max-w-7xl px-4">
          <div
            className={cn(
              "flex items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 sm:px-5",
              scrolled
                ? "bg-background/80 shadow-lg shadow-foreground/5 backdrop-blur-lg"
                : "bg-transparent",
            )}
          >
            {/* لوگو: تو صفحه‌ی اصلی می‌ره بالای صفحه، تو بقیه‌ی صفحه‌ها برمی‌گرده خونه */}
            <Link href={isHome ? "#top" : "/"} className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.logo}
                alt={siteConfig.name}
                className="h-12 w-12 object-contain sm:h-14 sm:w-14"
              />
              <span className="font-display text-xl font-extrabold tracking-tight">{siteConfig.name}</span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {isHome &&
                links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {link.label}
                  </a>
                ))}
              <Link
                href="/products"
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted hover:text-foreground",
                  isProducts ? "bg-muted text-foreground" : "text-foreground/70",
                )}
              >
                <LayoutGrid className={cn("h-4 w-4", isProducts && "text-primary")} />
                همه‌ی محصولات
              </Link>
              <Link
                href="/wishlist"
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted hover:text-foreground",
                  isWishlist ? "bg-muted text-foreground" : "text-foreground/70",
                )}
              >
                <Heart className={cn("h-4 w-4", isWishlist && "fill-primary text-primary")} />
                علاقه‌مندی‌ها
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              {!hideHeaderSearch && (
                <div className="flex items-center">
                  {/* Search bar inline (دسکتاپ) + پیشنهادها */}
                  <div
                    ref={desktopBox.containerRef}
                    className={cn("relative", isWide ? "block" : "hidden")}
                  >
                    <div
                      className={cn(
                        "overflow-hidden transition-all duration-300 ease-out",
                        searchOpen ? "w-72 opacity-100" : "w-0 opacity-0",
                      )}
                    >
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          desktopBox.submit()
                        }}
                        role="search"
                        className="group flex h-11 items-center rounded-full border border-border bg-card p-1 transition-all duration-300 ease-out focus-within:border-primary focus-within:shadow-md"
                      >
                        <Search className="ms-3 h-4 w-4 shrink-0 text-muted-foreground transition-colors duration-200 ease-out group-focus-within:text-primary" />
                        <input
                          ref={desktopBox.inputRef}
                          type="text"
                          {...desktopBox.inputProps}
                          onKeyDown={(e) => {
                            desktopBox.inputProps.onKeyDown(e)
                            if (e.key === "Escape") setSearchOpen(false)
                          }}
                          tabIndex={searchOpen ? 0 : -1}
                          placeholder="جستجوی خوشمزه‌ها..."
                          aria-label="جستجوی محصول"
                          className="min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                        <SearchSubmitButton tabIndex={searchOpen ? 0 : -1} />
                      </form>
                    </div>
                    <SuggestPanel box={desktopBox} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchOpen((v) => !v)}
                    aria-label={searchOpen ? "بستن جستجو" : "جستجو"}
                    aria-expanded={searchOpen}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
                  >
                    {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
                  </button>
                </div>
              )}

              <div className="hidden md:flex">
                <ThemeToggle />
              </div>

              <button
                type="button"
                aria-label={isLoggedIn ? "ورود یا ثبت‌نام" : "حساب کاربری"}
                className='flex h-11 w-11 items-center justify-center rounded-full border bg-card text-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-secondary hover:shadow-md'
              >
                {isLoggedIn ? <User className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
              </button>

              <button
                type="button"
                onClick={open}
                aria-label={`باز کردن سبد، ${count.toLocaleString("fa-IR")} مورد`}
                className="relative flex h-11 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-bold text-background transition-transform hover:scale-105 active:scale-95"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">سبد</span>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-black text-primary-foreground tabular-nums">
                  {count.toLocaleString("fa-IR")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="باز و بسته کردن منو"
                aria-expanded={menuOpen}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-foreground transition-transform hover:scale-105 active:scale-95 md:hidden"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Search bar below header (موبایل و تبلت) + پیشنهادها */}
          {!hideHeaderSearch && (
            <div
              ref={mobileBox.containerRef}
              className={cn("relative", isWide ? "hidden" : "block")}
            >
              <div
                className={cn(
                  "mt-2 overflow-hidden rounded-full transition-all duration-300",
                  searchOpen
                    ? "max-h-16 opacity-100"
                    : "pointer-events-none max-h-0 opacity-0",
                )}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    mobileBox.submit()
                  }}
                  role="search"
                  className="group flex h-12 items-center rounded-full border border-border bg-card p-1 transition-all duration-300 ease-out focus-within:border-primary focus-within:shadow-md"
                >
                  <Search className="ms-4 h-[18px] w-[18px] shrink-0 text-muted-foreground transition-colors duration-200 ease-out group-focus-within:text-primary" />
                  <input
                    ref={mobileBox.inputRef}
                    type="text"
                    {...mobileBox.inputProps}
                    onKeyDown={(e) => {
                      mobileBox.inputProps.onKeyDown(e)
                      if (e.key === "Escape") setSearchOpen(false)
                    }}
                    tabIndex={searchOpen ? 0 : -1}
                    placeholder="جستجوی خوشمزه‌ها..."
                    aria-label="جستجوی محصول"
                    className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                  <SearchSubmitButton tabIndex={searchOpen ? 0 : -1} />
                </form>
              </div>
              <SuggestPanel box={mobileBox} />
            </div>
          )}

          {/* Mobile menu */}
          <div
            className={cn(
              "mt-2 overflow-hidden rounded-3xl bg-background/95 shadow-lg backdrop-blur-lg transition-all duration-300 md:hidden",
              menuOpen ? "max-h-96 opacity-100" : "pointer-events-none max-h-0 opacity-0",
            )}
          >
            <nav className="flex flex-col p-3">
              {isHome &&
                links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-2xl px-4 py-3 text-base font-semibold text-foreground/80 transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </a>
                ))}
              <Link
                href="/products"
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-2 rounded-2xl px-4 py-3 text-base font-semibold transition-colors hover:bg-muted",
                  isProducts ? "bg-muted text-foreground" : "text-foreground/80",
                )}
              >
                <LayoutGrid className={cn("h-4 w-4", isProducts && "text-primary")} />
                همه‌ی محصولات
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-2 rounded-2xl px-4 py-3 text-base font-semibold transition-colors hover:bg-muted",
                  isWishlist ? "bg-muted text-foreground" : "text-foreground/80",
                )}
              >
                <Heart className={cn("h-4 w-4", isWishlist && "fill-primary text-primary")} />
                علاقه‌مندی‌ها
              </Link>
              <div className="my-1 border-t border-border" />
              <div className="flex items-center justify-between rounded-2xl px-4 py-3">
                <span className="text-base font-semibold text-foreground/80">تغییر تم</span>
                <ThemeToggle />
              </div>
            </nav>
          </div>
        </div>
      </header>
    </>
  )
}