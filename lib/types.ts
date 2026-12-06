export const PAGE_SIZE = 20;

export const LEAD_STATUSES = ["new", "contacted", "quoted", "converted", "lost"] as const;
export const LEAD_SOURCES = ["contact", "quote", "product", "home", "manual"] as const;
export const ORDER_STATUSES = ["pending", "confirmed", "in_production", "dispatched", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "partial", "paid", "refunded"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type Spec = { label: string; value: string };

export type Category = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  images: string[];
  features: string[];
  specs: Spec[];
  price: number | null;
  unit: string | null;
  min_order_qty: number;
  badge: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  category?: Pick<Category, "id" | "slug" | "name"> | null;
};

export type QuoteItem = { product_id: string; name: string; slug: string; quantity: number };

export type Lead = {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  city: string | null;
  subject: string | null;
  message: string | null;
  items: QuoteItem[];
  source: LeadSource;
  status: LeadStatus;
  notes: string | null;
};

export type OrderItem = {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total?: number;
};

export type Order = {
  id: string;
  created_at: string;
  updated_at: string;
  order_number: string;
  lead_id: string | null;
  customer_name: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  gstin: string | null;
  billing_address: string | null;
  shipping_address: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  shipping_fee: number;
  total: number;
  amount_paid: number;
  expected_dispatch: string | null;
  notes: string | null;
  order_items?: OrderItem[];
};

export type Client = {
  id: string;
  name: string;
  logo_url: string | null;
  website: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  quote: string;
  rating: number;
  avatar_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export const HERO_FITS = ["cover", "contain"] as const;
export type HeroFit = (typeof HERO_FITS)[number];

export type HeroSlide = {
  id: string;
  image_url: string;
  alt: string | null;
  caption: string | null;
  /** cover: photo fills the circle. contain: whole image shown on the circle background (best for cut-out PNGs). */
  fit: HeroFit;
  /** CSS object-position focus point; only set for the built-in placeholders. */
  position?: string;
  sort_order: number;
  is_active: boolean;
};

export type Stat = { value: string; label: string };

export type SiteSettings = {
  id: number;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  map_query: string;
  hours: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  youtube_url: string;
  catalog_url: string;
  stats: Stat[];
  announcement: string;
};

export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialActionState: ActionState = { ok: false };
