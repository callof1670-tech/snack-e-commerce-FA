export type Accent = "coral" | "blue" | "yellow" | "mint" | "pink" | "lavender"

export type Badge = "پرفروش" | "جدید" | "محدود"

export type Category = {
  id: string
  name: string
  tagline: string
  image: string
  accent: Accent
}

export type Product = {
  id: string
  name: string
  description: string
  price: number
  regularPrice?: number
  image: string
  accent: Accent
  badge?: Badge
  rating: number
  packSize?: string
}

export function formatPrice(value: number) {
  return `${value.toLocaleString("fa-IR")} تومان`
}

export const categories: Category[] = [
  { id: "sodas", name: "نوشابه", tagline: "گازدار و باحال", image: "/images/cat-sodas.png", accent: "coral" },
  { id: "chips", name: "چیپس", tagline: "پر سر و صدا و ترد", image: "/images/cat-chips.png", accent: "yellow" },
  { id: "cakes", name: "کیک", tagline: "نرم و شیرین", image: "/images/cat-cakes.png", accent: "mint" },
  { id: "cookies", name: "کوکی", tagline: "نرم و لعاب‌دار", image: "/images/cat-cookies.png", accent: "blue" },
  { id: "candy", name: "آبنبات", tagline: "لَزج و رنگارنگ", image: "/images/cat-candy.png", accent: "pink" },
  { id: "energy", name: "انرژی‌زا", tagline: "سوخت کامل", image: "/images/cat-energy.png", accent: "lavender" },
]

export const products: Product[] = [
  {
    id: "cherry-cola",
    name: "کولا آلبالویی بمب",
    description: "کولای گازدار آلبالو با یه ضربه‌ی وحشی.",
    price: 45000,
    image: "/images/prod-cola.png",
    accent: "coral",
    badge: "پرفروش",
    rating: 4.9,
  },
  {
    id: "nacho-chips",
    name: "چیپس ناچو آتشین",
    description: "چیپس ذرت ترد با ضربه‌ی پنیر تند.",
    price: 62000,
    image: "/images/prod-chips.png",
    accent: "yellow",
    badge: "جدید",
    rating: 4.7,
  },
  {
    id: "pink-cupcake",
    name: "کاپ‌کیک رنگین",
    description: "کیک وانیلی پفکی با فراستینگ صورتی رویایی.",
    price: 78000,
    image: "/images/prod-cupcake.png",
    accent: "mint",
    rating: 4.8,
  },
  {
    id: "choco-cookies",
    name: "کوکی شکلاتی داغ",
    description: "گرم، نرم و پر از شکلات.",
    price: 89000,
    image: "/images/prod-cookies.png",
    accent: "blue",
    badge: "پرفروش",
    rating: 5.0,
  },
  {
    id: "gummy-bears",
    name: "پاستیل رنگین‌کمانی",
    description: "خرس‌های میوه‌ای لَزج در همه رنگ‌ها.",
    price: 55000,
    image: "/images/prod-gummy.png",
    accent: "pink",
    rating: 4.6,
  },
  {
    id: "tropic-energy",
    name: "انرژی‌زای تروپیکال",
    description: "سوخت گرمسیریِ برقی، بدون افت.",
    price: 68000,
    image: "/images/prod-energy.png",
    accent: "lavender",
    badge: "محدود",
    rating: 4.8,
  },
  {
    id: "choco-bar",
    name: "شکلات کاراملی",
    description: "شیرشکلاتِ تیکه‌دار با مغز کارامل.",
    price: 52000,
    image: "/images/prod-chocolate.png",
    accent: "coral",
    rating: 4.7,
  },
  {
    id: "sprinkle-donut",
    name: "دونات مجلسی",
    description: "دوناتِ نرم با بارونی از اسپرینکل.",
    price: 60000,
    image: "/images/prod-donut.png",
    accent: "pink",
    badge: "جدید",
    rating: 4.9,
  },
]

export const accentBg: Record<Accent, string> = {
  coral: "bg-coral",
  blue: "bg-blue",
  yellow: "bg-yellow",
  mint: "bg-mint",
  pink: "bg-pink",
  lavender: "bg-lavender",
}

export const accentSoft: Record<Accent, string> = {
  coral: "bg-coral/12",
  blue: "bg-blue/12",
  yellow: "bg-yellow/25",
  mint: "bg-mint/25",
  pink: "bg-pink/12",
  lavender: "bg-lavender/18",
}

export const accentText: Record<Accent, string> = {
  coral: "text-coral",
  blue: "text-blue",
  yellow: "text-yellow-foreground",
  mint: "text-mint-foreground",
  pink: "text-pink",
  lavender: "text-lavender",
}

const allAccents: Accent[] = ["coral", "blue", "yellow", "mint", "pink", "lavender"]

export const accentSolid: Record<Accent, string> = {
  coral: "bg-coral text-coral-foreground",
  blue: "bg-blue text-blue-foreground",
  yellow: "bg-yellow text-yellow-foreground",
  mint: "bg-mint text-mint-foreground",
  pink: "bg-pink text-pink-foreground",
  lavender: "bg-lavender text-lavender-foreground",
}

export function packSizeAccent(product: Product): Accent {
  const options = allAccents.filter((a) => a !== product.accent)
  const hash = [...product.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return options[hash % options.length]
}