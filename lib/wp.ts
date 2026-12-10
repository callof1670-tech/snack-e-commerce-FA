import type { Product, Accent } from "@/lib/products";
import { DEFAULT_SORT, wcSortQuery, type SortKey } from "@/lib/sort";
import type { FoodProductData } from "@/components/food-product-page";

const accents: Accent[] = ["coral", "blue", "yellow", "mint", "pink", "lavender"];

// مدت کش (ثانیه). فقط همین عدد رو عوض کن تا همه‌جا عوض بشه
const REVALIDATE_SECONDS = 60;

export type WPCategory = {
  id: number;
  name: string;
  slug: string;
  count: number;
};

function authHeaders() {
  const username = process.env.WP_USERNAME;
  const password = process.env.WP_APP_PASSWORD;
  const auth = Buffer.from(`${username}:${password}`).toString("base64");
  return { Authorization: `Basic ${auth}` };
}

// درخواست به ووکامرس با کش + خوندن امن جواب (اگه جواب خراب باشه، دلیلش تو ارور نوشته می‌شه)
async function wcFetch(path: string) {
  const url = `${process.env.WC_API_URL}${path}`;
  const res = await fetch(url, {
    headers: authHeaders(),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`WooCommerce ${res.status} | ${url} | ${text.slice(0, 300)}`);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid JSON from: ${url}\n` +
        `START: ${text.slice(0, 120)}\n` +
        `EXTRA TEXT AFTER JSON: ${text.slice(280, 700)}`,
    );
  }
}

// تبدیل یک محصول ووکامرس به محصول مخصوص سایت (برای همه‌ی بخش‌ها مشترکه)
function mapProduct(p: any, i: number): Product {
  return {
    id: String(p.id),
    name: p.name,
    description: (p.short_description ?? "").replace(/<[^>]+>/g, ""),
    price: parseFloat(p.price) || 0,
    regularPrice: parseFloat(p.regular_price) || undefined,
    image: p.images?.[0]?.src || "/placeholder.svg",
    accent: accents[i % accents.length],
    badge: p.featured ? "پرفروش" : undefined,
    rating: parseFloat(p.average_rating) || 0,
    packSize: p.meta_data?.find((m: any) => m.key === "pack_size")?.value || undefined,
  };
}

// بخش جستجوی ووکامرس برای آدرس
function searchParam(q?: string) {
  return q ? `&search=${encodeURIComponent(q)}` : "";
}

export async function getPosts() {
  const res = await fetch("http://localhost/headl/wp-json/wp/v2/posts", {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  return res.json();
}

// همه‌ی محصولات؛ اگه آیدی دسته‌ها داده بشه، فقط محصولات اون دسته‌ها (یا با هم)
// اگه q داده بشه، فقط محصولاتی که تو اسم یا توضیحشون این عبارت هست
export async function getProducts(
  sort: SortKey = DEFAULT_SORT,
  categoryIds: number[] = [],
  q?: string,
): Promise<Product[]> {
  const catParam = categoryIds.length ? `&category=${categoryIds.join(",")}` : "";
  const data = await wcFetch(
    `/products?per_page=100&${wcSortQuery[sort]}${catParam}${searchParam(q)}`,
  );
  return data.map(mapProduct);
}

// دسته‌بندی‌های واقعی از ووکامرس (بدون «دسته‌بندی نشده» و دسته‌های خالی)
export async function getCategories(): Promise<WPCategory[]> {
  const data = await wcFetch(`/products/categories?per_page=100&hide_empty=true`);
  return data
    .filter((c: any) => c.slug !== "uncategorized")
    .map((c: any): WPCategory => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      count: c.count,
    }));
}

// محصولات یک دسته، بر اساس نامک (slug) دسته
export async function getProductsByCategorySlug(
  slug: string,
  sort: SortKey = DEFAULT_SORT,
  q?: string,
): Promise<Product[]> {
  const cats = await wcFetch(`/products/categories?slug=${encodeURIComponent(slug)}`);
  if (!cats.length) return [];

  const data = await wcFetch(
    `/products?category=${cats[0].id}&per_page=100&${wcSortQuery[sort]}${searchParam(q)}`,
  );
  return data.map(mapProduct);
}

async function getProductsByTagSlug(slug: string): Promise<Product[]> {
  const tags = await wcFetch(`/products/tags?slug=${encodeURIComponent(slug)}`);
  if (!tags.length) return [];

  const data = await wcFetch(`/products?tag=${tags[0].id}`);
  return data.map(mapProduct);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return getProductsByTagSlug("featured");
}

export async function getBestsellerProducts(): Promise<Product[]> {
  return getProductsByTagSlug("bestseller");
}

// ───────────── صفحه‌ی اختصاصی محصول ─────────────

// حذف تگ‌های HTML از متن توضیحات ووکامرس
function stripHtml(html: string) {
  return (html ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
}

// قیمت به صورت متن فارسی (واحد پول را در CURRENCY_LABEL عوض کن)
const CURRENCY_LABEL = "تومان";

function formatPrice(value: number) {
  if (!value) return "قیمت نامشخص";
  return `${value.toLocaleString("fa-IR")} ${CURRENCY_LABEL}`;
}

// چند محصول مرتبط با آیدی‌هایشان (حداکثر ۴ تا)
async function getRelatedItems(ids: number[]) {
  if (!ids.length) return [];
  const data = await wcFetch(
    `/products?include=${ids.slice(0, 4).join(",")}&per_page=4`,
  );
  return data.map((p: any) => ({
    id: String(p.id),
    name: p.name,
    price: formatPrice(parseFloat(p.price) || 0),
    image: p.images?.[0]?.src || "/placeholder.svg",
  }));
}

// جزئیات کامل یک محصول. اگر پیدا نشد null برمی‌گرداند
export async function getProductDetail(id: string): Promise<FoodProductData | null> {
  let p: any;
  try {
    p = await wcFetch(`/products/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("WooCommerce 404")) return null;
    throw err;
  }

  const regular = parseFloat(p.regular_price) || 0;
  const current = parseFloat(p.price) || 0;
  const packSize = p.meta_data?.find((m: any) => m.key === "pack_size")?.value;

  // ویژگی‌های محصول (مثلاً طعم، وزن) به صورت یک تب
  const attributeItems: string[] = (p.attributes ?? []).map(
    (a: any) => `${a.name}: ${(a.options ?? []).join("، ")}`,
  );

  return {
    name: p.name,
    tagline: packSize ? `بسته‌بندی: ${packSize}` : undefined,
    price: formatPrice(current),
    oldPrice: p.on_sale && regular > current ? formatPrice(regular) : undefined,
    rating: parseFloat(p.average_rating) || 0,
    reviewCount: String(p.rating_count ?? 0),
    inStock: p.stock_status === "instock",
    description: stripHtml(p.description) || stripHtml(p.short_description),
    images: (p.images ?? []).map((img: any) => img.src),
    tabs: attributeItems.length
      ? [{ title: "مشخصات", items: attributeItems }]
      : [],
    related: await getRelatedItems(p.related_ids ?? []),
    accent: accents[Number(p.id) % accents.length],
    // محصول کامل برای دکمه‌های سبد خرید و علاقه‌مندی
    item: mapProduct(p, Number(p.id)),
  };
}