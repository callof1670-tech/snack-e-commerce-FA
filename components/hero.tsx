"use client"

import { ArrowLeft, Sparkles, Star } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { siteConfig } from "@/lib/site-config"

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-36">
      {/* soft color blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-yellow/40 blur-3xl animate-blob" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-pink/30 blur-3xl animate-blob [animation-delay:-4s]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-blue/20 blur-3xl animate-blob [animation-delay:-8s]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-6">
        <div className="text-center lg:text-right">
          <Reveal from="up">
            <span className="inline-flex items-center gap-2 rounded-full bg-mint/40 px-4 py-1.5 text-sm font-bold text-mint-foreground">
              <Sparkles className="h-4 w-4" />
              {siteConfig.hero.badge}
            </span>
          </Reveal>

          <Reveal from="up" delay={80}>
            <h1 className="mt-5 font-display text-5xl font-black leading-[1.15] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              {siteConfig.hero.titleStart}
              <span className="relative mx-2 inline-block text-primary">
                {siteConfig.hero.highlight}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 20"
                  className="absolute -bottom-2 left-0 w-full text-primary/40"
                  fill="none"
                >
                  <path
                    d="M3 14C50 4 150 4 197 12"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              {siteConfig.hero.titleEnd}
            </h1>
          </Reveal>

          <Reveal from="up" delay={160}>
            <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty lg:mx-0">
              {siteConfig.hero.subtitle}
            </p>
          </Reveal>

          <Reveal from="up" delay={240}>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <a
                href="#featured"
                className="group inline-flex h-14 items-center gap-2 rounded-full bg-primary px-8 text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/40 active:translate-y-0"
              >
                {siteConfig.hero.primaryButton}
                <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              </a>
              <a
                href="#categories"
                className="inline-flex h-14 items-center gap-2 rounded-full border-2 border-foreground/15 bg-background px-8 text-base font-bold text-foreground transition-all hover:-translate-y-0.5 hover:border-foreground/30"
              >
                {siteConfig.hero.secondaryButton}
              </a>
            </div>
          </Reveal>

          <Reveal from="up" delay={320}>
            <div className="mt-8 flex items-center justify-center gap-4 lg:justify-start">
              <div className="flex -space-x-3">
                {["bg-coral", "bg-blue", "bg-yellow", "bg-pink"].map((c) => (
                  <span
                    key={c}
                    className={`h-9 w-9 rounded-full border-2 border-background ${c}`}
                  />
                ))}
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow text-yellow" />
                  ))}
                </div>
                <p className="text-sm font-semibold text-muted-foreground">
                  {siteConfig.hero.socialProof}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Hero visual */}
        <Reveal from="scale" delay={120} className="relative">
          <div className="relative mx-auto aspect-square w-full max-w-lg">
            <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-coral/15 via-yellow/20 to-pink/15" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={siteConfig.hero.image}
              alt="انفجاری پرشور از تنقلات و نوشیدنی‌های رنگارنگ"
              className="relative h-full w-full rounded-[2.5rem] object-cover"
            />

            {/* floating badges */}
            <div className="absolute -left-3 top-10 animate-float rounded-2xl bg-background px-4 py-3 shadow-xl sm:-left-6">
              <p className="font-display text-sm font-extrabold">ارسال رایگان</p>
              <p className="text-xs text-muted-foreground">برای خرید بالای ۲۰۰ هزار تومان</p>
            </div>
            <div className="absolute -right-2 bottom-16 animate-float-slow rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-xl [animation-delay:-3s] sm:-right-6">
              <p className="font-display text-2xl font-black leading-none">۱۰۰٪</p>
              <p className="text-xs font-semibold opacity-90">پر از طعم</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
