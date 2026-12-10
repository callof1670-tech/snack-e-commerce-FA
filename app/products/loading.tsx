import { Bone } from "@/components/bone"

export default function ProductsLoading() {
  return (
    <div dir="rtl" className="mx-auto max-w-6xl px-4 pb-20 pt-32 sm:px-6" aria-busy="true">
      <Bone className="mb-3 h-10 w-48" />
      <Bone className="mb-8 h-5 w-24" />
      <Bone className="mb-4 h-14 w-full rounded-full" />
      <div className="mb-8 flex gap-3">
        <Bone className="h-11 w-28 rounded-full" />
        <Bone className="h-11 w-56 rounded-full" />
      </div >
      <div className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 min-[880px]:grid-cols-4 sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Bone key={i} className="h-[22rem] rounded-3xl" />
        ))}
      </div >
    </div >
  )
}
