import { cn } from "@/lib/utils"

// تکه‌ی اسکلت بارگذاری (مستطیل خاکستری چشمک‌زن)
export function Bone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-black/[0.07] dark:bg-white/10", className)}
    />
  )
}
