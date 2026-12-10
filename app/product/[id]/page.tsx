import { notFound } from "next/navigation"
import FoodProductPage from "@/components/food-product-page"
import { getProductDetail } from "@/lib/wp"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  // اگر محصول در ووکامرس نبود، صفحه‌ی ۴۰۴ نشان داده می‌شود
  const product = await getProductDetail(id)
  if (!product) notFound()

  return <FoodProductPage product={product} />
}