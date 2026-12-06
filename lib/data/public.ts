import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "../supabase/public";
import { TAGS } from "../revalidate";
import { seedCategories, seedClients, seedHeroSlides, seedProducts, seedSettings, seedTestimonials } from "../seed";
import type { Category, Client, HeroSlide, Product, SiteSettings, Testimonial } from "../types";

function withCategories(products: Omit<Product, "category">[], categories: Category[]): Product[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return products
    .filter((p) => !p.category_id || byId.has(p.category_id))
    .map((p) => {
      const c = p.category_id ? byId.get(p.category_id) : null;
      return {
        ...p,
        price: p.price === null ? null : Number(p.price),
        images: p.images ?? [],
        features: p.features ?? [],
        specs: p.specs ?? [],
        category: c ? { id: c.id, slug: c.slug, name: c.name } : null,
      };
    });
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  const db = createPublicClient();
  if (!db) return seedCategories;
  const { data, error } = await db
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  return error || !data ? seedCategories : (data as Category[]);
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  const categories = await getCategories();
  const db = createPublicClient();
  if (!db) return withCategories(seedProducts, categories);
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error || !data) return withCategories(seedProducts, seedCategories);
  return withCategories(data as Product[], categories);
}

export async function getFeaturedProducts(limit = 8) {
  const products = await getProducts();
  const featured = products.filter((p) => p.is_featured);
  return (featured.length ? featured : products).slice(0, limit);
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(product: Product, limit = 4) {
  const products = await getProducts();
  const same = products.filter((p) => p.id !== product.id && p.category_id === product.category_id);
  const others = products.filter((p) => p.id !== product.id && p.category_id !== product.category_id);
  return [...same, ...others].slice(0, limit);
}

export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.clients);
  const db = createPublicClient();
  if (!db) return seedClients;
  const { data, error } = await db.from("clients").select("*").eq("is_active", true).order("sort_order");
  return error || !data ? seedClients : (data as Client[]);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.testimonials);
  const db = createPublicClient();
  if (!db) return seedTestimonials;
  const { data, error } = await db.from("testimonials").select("*").eq("is_active", true).order("sort_order");
  return error || !data ? seedTestimonials : (data as Testimonial[]);
}

/** Visible hero slides; falls back to the built-in photos when none are set up (or the table is missing). */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.hero);
  const db = createPublicClient();
  if (!db) return seedHeroSlides;
  const { data, error } = await db
    .from("hero_slides")
    .select("id, image_url, alt, caption, fit, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order")
    .order("created_at")
    .limit(12);
  return error || !data?.length ? seedHeroSlides : (data as HeroSlide[]);
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.settings);
  const db = createPublicClient();
  if (!db) return seedSettings;
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) return seedSettings;
  // Merge field by field so a blank DB value never empties the site.
  const merged = { ...seedSettings } as Record<string, unknown>;
  for (const [k, v] of Object.entries(data)) {
    if (v === null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    merged[k] = v;
  }
  return merged as SiteSettings;
}
