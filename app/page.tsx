import { Hero } from "@/components/hero"
import { MarqueeStrip } from "@/components/marquee-strip"
import { Categories } from "@/components/categories"
import { FeaturedProducts } from "@/components/featured-products"
import { Bestsellers } from "@/components/bestsellers"
import { BrandStory } from "@/components/brand-story"
import { Newsletter } from "@/components/newsletter"

export default function Page() {
  return (
    <main>
      <Hero />
      <MarqueeStrip />
      <Categories />
      <FeaturedProducts />
      <Bestsellers />
      <BrandStory />
      <Newsletter />
    </main>
  )
}