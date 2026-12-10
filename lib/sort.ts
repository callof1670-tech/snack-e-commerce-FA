export type SortKey = "popular" | "cheapest" | "expensive" | "newest"

export const DEFAULT_SORT: SortKey = "popular"

export const sortOptions: { key: SortKey; label: string }[] = [
  { key: "popular", label: "پرفروش‌ترین" },
  { key: "cheapest", label: "ارزان‌ترین" },
  { key: "expensive", label: "گران‌ترین" },
  { key: "newest", label: "جدیدترین" },
]

// پارامترهای مرتب‌سازی ووکامرس برای هر گزینه
export const wcSortQuery: Record<SortKey, string> = {
  popular: "orderby=popularity&order=desc",
  cheapest: "orderby=price&order=asc",
  expensive: "orderby=price&order=desc",
  newest: "orderby=date&order=desc",
}

// اگه مقدار آدرس نامعتبر بود، حالت پیش‌فرض رو برمی‌گردونه
export function parseSort(value?: string): SortKey {
  return sortOptions.some((o) => o.key === value)
    ? (value as SortKey)
    : DEFAULT_SORT
}