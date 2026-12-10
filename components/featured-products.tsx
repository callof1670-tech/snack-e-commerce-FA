import { getFeaturedProducts } from "@/lib/wp"
import { ProductCard } from "@/components/product-card"
import { Reveal } from "@/components/reveal"
import { siteConfig } from "@/lib/site-config"

export async function FeaturedProducts() {
  const products = await getFeaturedProducts();
  const { featured } = siteConfig
  return (
    <section id="featured" className="scroll-mt-24 bg-secondary/50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue/15 px-4 py-1.5 text-sm font-bold text-blue">
              {featured.badge}
            </span>
            <h2 className="mt-4 font-display text-4xl font-black tracking-tight text-balance sm:text-5xl">
              {featured.titleStart} <span className="text-primary">{featured.highlight}</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-muted-foreground text-pretty">
              {featured.subtitle}
            </p>
          </Reveal>
        </div>

        {/* 2 columns -> 3 columns -> 4 columns */}
        <div className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 min-[880px]:grid-cols-4 sm:gap-4">
          {products.map((product, i) => (
            <Reveal key={product.id} from="up" delay={(i % 4) * 80} className="h-full">
              <ProductCard product={product} compact />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}