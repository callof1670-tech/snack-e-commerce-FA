import { ArrowUpLeft } from "lucide-react"
import { accentSoft, categories } from "@/lib/products"
import { Reveal } from "@/components/reveal"
import { siteConfig } from "@/lib/site-config"

export function Categories() {
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:py-24">
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <Reveal>
          <h2 className="font-display text-4xl font-black tracking-tight text-balance sm:text-5xl">
            {siteConfig.categories.titleStart}{" "}<span className="text-primary">{siteConfig.categories.highlight}</span>
          </h2>
          <p className="mt-3 max-w-md text-lg text-muted-foreground text-pretty">
            {siteConfig.categories.subtitle}
          </p>
        </Reveal>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
        {categories.map((cat, i) => (
          <Reveal key={cat.id} from="up" delay={i * 70}>
            <a
              href={`/products?category=${cat.id}`}
              className={`group relative flex h-full flex-col overflow-hidden rounded-3xl ${accentSoft[cat.accent]} p-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:p-6`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-xl font-extrabold sm:text-2xl">{cat.name}</h3>
                  <p className="text-sm font-medium text-muted-foreground">{cat.tagline}</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background/70 text-foreground transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowUpLeft className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4 flex flex-1 items-end justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image || "/placeholder.svg"}
                  alt={`تنقلات ${cat.name}`}
                  className="h-28 w-full object-contain transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 sm:h-36"
                />
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
