import { Bone } from "@/components/bone"

export default function ProductLoading() {
  return (
    <div dir="rtl" className="min-h-screen" aria-busy="true">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Bone className="mb-6 h-5 w-64 max-w-full" />
        <div className="grid gap-10 lg:grid-cols-2">
          <Bone className="aspect-square w-full rounded-3xl" />
          <div className="space-y-6">
            <Bone className="h-7 w-28 rounded-full" />
            <Bone className="h-9 w-3/4" />
            <Bone className="h-5 w-1/3" />
            <Bone className="h-10 w-2/5" />
            <div className="space-y-3">
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-2/3" />
            </div >
            <div className="flex items-center gap-3">
              <Bone className="h-12 w-32 rounded-full" />
              <Bone className="h-12 flex-1 rounded-full" />
              <Bone className="size-12 rounded-full" />
            </div >
          </div >
        </div >
      </main>
    </div >
  )
}
