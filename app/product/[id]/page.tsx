import type { Metadata } from "next"
import { notFound } from "next/navigation"
import FoodProductPage from "@/components/food-product-page"
import { getProductDetail } from "@/lib/wp"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProductDetail(id)
  if (!product) return { title: "محصول پیدا نشد" }

  const description = (product.description || `${product.name} — خرید از خوش‌مزه`)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160)
  const image = product.images[0]

  return {
    title: product.name,
    description,
    ...(image
      ? {
          openGraph: {
            title: product.name,
            description,
            type: "website",
            images: [{ url: image, alt: product.name }],
          },
        }
      : {}),
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params

  // اگر محصول در ووکامرس نبود، صفحه‌ی ۴۰۴ نشان داده می‌شود
  const product = await getProductDetail(id)
  if (!product) notFound()

  return <FoodProductPage product={product} />
}