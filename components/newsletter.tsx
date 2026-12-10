"use client"

import { useState, type FormEvent } from "react"
import { Check, Send } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [done, setDone] = useState(false)
  const { newsletter } = siteConfig

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email) return
    setDone(true)
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-foreground px-6 py-14 text-background sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -left-10 top-0 h-56 w-56 rounded-full bg-coral/40 blur-3xl animate-blob" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-blue/40 blur-3xl animate-blob [animation-delay:-5s]" />

        <div className="relative mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-background/10 px-4 py-1.5 text-sm font-bold">
            {newsletter.badge}
          </span>
          <h2 className="mt-5 font-display text-4xl font-black leading-tight tracking-tight text-balance sm:text-5xl">
            {newsletter.title}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-lg text-background/70 text-pretty">
            {newsletter.subtitle}
          </p>

          {done ? (
            <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 rounded-full bg-mint px-6 py-4 font-display text-lg font-bold text-mint-foreground">
              <Check className="h-6 w-6" />
              {newsletter.successText}
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                آدرس ایمیل
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={newsletter.placeholder}
                className="h-14 flex-1 rounded-full border-0 bg-background px-6 text-base font-medium text-foreground outline-none ring-2 ring-transparent transition-shadow placeholder:text-muted-foreground focus:ring-primary"
              />
              <button
                type="submit"
                className="group inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
              >
                {newsletter.buttonText}
                <Send className="h-4 w-4 -scale-x-100 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </form>
          )}
          <p className="mt-4 text-sm text-background/50">{newsletter.footnote}</p>
        </div>
      </div>
    </section>
  )
}