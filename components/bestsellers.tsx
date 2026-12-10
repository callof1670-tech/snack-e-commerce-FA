import { Flame, Zap } from "lucide-react"
import { getBestsellerProducts } from "@/lib/wp"
import { ProductCard } from "@/components/product-card"
import { Reveal } from "@/components/reveal"
import { siteConfig } from "@/lib/site-config"

export async function Bestsellers() {
  const highlighted = await getBestsellerProducts()
  const { promo } = siteConfig

  return (
    <section id="bestsellers" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      {/* Promo banner */}
      <Reveal from="scale">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-10 text-primary-foreground sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-yellow/30 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/4 h-52 w-52 rounded-full bg-pink/30 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-1.5 text-sm font-bold">
                <Flame className="h-4 w-4" />
                {promo.badge}
              </span>
              <h2 className="mt-4 font-display text-4xl font-black leading-tight tracking-tight text-balance sm:text-5xl">
                {promo.titleLine1}
                <br />
                {promo.titleLine2}
              </h2>
              <p className="mt-3 max-w-md text-lg font-medium opacity-90 text-pretty">
                {promo.subtitle}
              </p>
            </div>
            <a
              href="#featured"
              className="group inline-flex h-14 shrink-0 items-center gap-2 rounded-full bg-background px-8 text-base font-bold text-foreground transition-transform hover:-translate-y-0.5 hover:scale-105 active:scale-95"
            >
              <Zap className="h-5 w-5 text-primary transition-transform group-hover:rotate-12" />
              {promo.buttonText}
            </a>
          </div>
        </div>
      </Reveal>

      {/* Bestseller highlights */}
      <div className="mt-14">
        <Reveal>
          <h3 className="mb-8 font-display text-3xl font-black tracking-tight sm:text-4xl">
            {promo.bestsellersTitleStart} <span className="text-primary">{promo.bestsellersHighlight}</span>
          </h3>
        </Reveal>

        {/* 2 columns -> 3 columns -> 4 columns */}
        <div className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 min-[880px]:grid-cols-4 sm:gap-4">
          {highlighted.map((product, i) => (
            <Reveal key={product.id} from="up" delay={(i % 4) * 80} className="h-full">
              <ProductCard product={product} compact />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}