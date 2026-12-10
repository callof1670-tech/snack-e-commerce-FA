import { Heart, Rocket, Sparkles } from "lucide-react"
import { Reveal } from "@/components/reveal"
import { siteConfig } from "@/lib/site-config"

const perkStyles = [
  { icon: Rocket, accent: "bg-blue/15 text-blue" },
  { icon: Sparkles, accent: "bg-mint/30 text-mint-foreground" },
  { icon: Heart, accent: "bg-pink/15 text-pink" },
]

export function BrandStory() {
  const story = siteConfig.story
  return (
    <section id="story" className="scroll-mt-24 bg-secondary/50 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-14">
        <Reveal from="left" className="order-2 lg:order-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-yellow/30 px-4 py-1.5 text-sm font-bold text-yellow-foreground">
            {story.badge}
          </span>
          <h2 className="mt-4 font-display text-4xl font-black tracking-tight text-balance sm:text-5xl">
            {story.titleStart}{" "}
            <span className="text-primary">{story.highlight}</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
            {story.paragraph1}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground text-pretty">
            {story.paragraph2}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {story.perks.map((perk, i) => {
              const Icon = perkStyles[i].icon
              return (
                <div key={perk.title} className="rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/60">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${perkStyles[i].accent}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-display text-base font-extrabold">{perk.title}</p>
                  <p className="text-sm text-muted-foreground">{perk.text}</p>
                </div>
              )
            })}
          </div>
        </Reveal>

        <Reveal from="right" className="order-1 lg:order-2">
          <div className="relative">
            <div className="absolute -inset-3 -rotate-2 rounded-[2.5rem] bg-gradient-to-tr from-coral/20 via-pink/15 to-yellow/25" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={story.image}
              alt={story.imageAlt}
              className="relative aspect-[4/5] w-full rounded-[2.5rem] object-cover"
            />
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-2xl bg-background px-6 py-3 text-center shadow-xl">
              <p className="font-display text-2xl font-black text-primary">{story.statNumber}</p>
              <p className="text-xs font-semibold text-muted-foreground">{story.statLabel}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}