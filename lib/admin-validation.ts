import { z } from "zod";
import { HERO_FITS, LEAD_STATUSES, ORDER_STATUSES, PAYMENT_STATUSES } from "./types";
import { phoneRegex } from "./validation";

const nullable = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const slug = z
  .string()
  .trim()
  .min(2, "Slug is required")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");
const url = z.string().trim().url("Enter a valid URL");

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  slug,
  tagline: nullable(200),
  description: nullable(1000),
  image_url: nullable(500),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(200),
  slug,
  category_id: z.string().uuid("Choose a category").nullable(),
  sku: nullable(60),
  short_description: nullable(300),
  description: nullable(5000),
  images: z.array(url).max(12, "Up to 12 images"),
  features: z.array(z.string().trim().min(1).max(200)).max(20),
  specs: z.array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(200) })).max(30),
  price: z.number().nonnegative().nullable(),
  unit: nullable(30),
  min_order_qty: z.coerce.number().int().min(1).default(1),
  badge: nullable(40),
  is_featured: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().default(0),
});

export const clientSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  logo_url: nullable(500),
  website: nullable(300),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean(),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  role: nullable(120),
  company: nullable(160),
  quote: z.string().trim().min(10, "Quote is too short").max(1000),
  rating: z.coerce.number().int().min(1).max(5),
  avatar_url: nullable(500),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean(),
});

export const heroSlideSchema = z.object({
  image_url: z.string().trim().min(1, "Upload an image").max(500).pipe(url),
  alt: nullable(160),
  caption: nullable(60),
  fit: z.enum(HERO_FITS),
  is_active: z.boolean(),
});

export const heroImagesSchema = z.array(url).min(1, "Upload at least one image").max(12, "Up to 12 images at a time");
export const heroOrderSchema = z.array(z.string().uuid()).min(1).max(100);

export const settingsSchema = z.object({
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone, e.g. +91 98765 43210"),
  whatsapp: z.string().trim().regex(phoneRegex, "Digits with country code, e.g. 919876543210"),
  email: z.string().trim().email("Enter a valid email"),
  address: z.string().trim().min(5).max(400),
  map_query: z.string().trim().max(300),
  hours: z.string().trim().max(120),
  facebook_url: z.string().trim().max(300),
  instagram_url: z.string().trim().max(300),
  linkedin_url: z.string().trim().max(300),
  youtube_url: z.string().trim().max(300),
  catalog_url: z.string().trim().max(500),
  announcement: z.string().trim().max(200),
  stats: z.array(z.object({ value: z.string().trim().min(1).max(20), label: z.string().trim().min(1).max(60) })).max(6),
});

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES),
  notes: nullable(4000),
});

export const orderItemSchema = z.object({
  product_id: z.string().uuid().nullable(),
  product_name: z.string().trim().min(1, "Item name required").max(200),
  quantity: z.coerce.number().int().min(1),
  unit_price: z.coerce.number().nonnegative(),
});

export const orderSchema = z.object({
  lead_id: z.string().uuid().nullable(),
  customer_name: z.string().trim().min(2, "Customer name is required").max(160),
  phone: nullable(20),
  email: nullable(160),
  company: nullable(160),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => !v || /^[0-9A-Z]{15}$/.test(v), "GSTIN must be 15 characters")
    .transform((v) => v || null),
  billing_address: nullable(600),
  shipping_address: nullable(600),
  status: z.enum(ORDER_STATUSES),
  payment_status: z.enum(PAYMENT_STATUSES),
  tax_rate: z.coerce.number().min(0).max(100),
  shipping_fee: z.coerce.number().min(0),
  amount_paid: z.coerce.number().min(0),
  expected_dispatch: z.string().trim().transform((v) => v || null),
  notes: nullable(4000),
  items: z.array(orderItemSchema).min(1, "Add at least one item").max(100),
});
