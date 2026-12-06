"use client";

import { useActionState, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveCategory, saveProduct } from "@/app/admin/actions/catalog";
import { saveClient, saveSettings, saveTestimonial } from "@/app/admin/actions/content";
import { saveHeroSlide } from "@/app/admin/actions/hero";
import { createLead, updateLead } from "@/app/admin/actions/leads";
import { saveOrder } from "@/app/admin/actions/orders";
import {
  initialActionState,
  LEAD_STATUSES,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type Category,
  type Client,
  type HeroSlide,
  type Lead,
  type Order,
  type OrderItem,
  type Product,
  type SiteSettings,
  type Spec,
  type Testimonial,
} from "@/lib/types";
import { cn, formatINR, slugify, titleCase } from "@/lib/utils";
import { FormMessage, SubmitButton } from "./client-ui";
import { ImageUploader } from "./image-uploader";
import { adminInput, Card, Field } from "./ui";

const textarea = cn(adminInput, "h-auto py-2.5");

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-brand-900">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 rounded accent-accent-500" />
      {label}
    </label>
  );
}

/** Editable list of strings, serialised as JSON into a hidden input. */
function ListEditor({ name, initial, placeholder }: { name: string; initial: string[]; placeholder: string }) {
  const [rows, setRows] = useState(initial.length ? initial : [""]);
  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => r.trim()).filter(Boolean))} />
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <input value={r} onChange={(e) => setRows((p) => p.map((x, k) => (k === i ? e.target.value : x)))} placeholder={placeholder} className={adminInput} />
          <button type="button" onClick={() => setRows((p) => p.filter((_, k) => k !== i))} className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setRows((p) => [...p, ""])} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline">
        <Plus className="size-4" /> Add
      </button>
    </div>
  );
}

/** Editable list of {label, value} pairs (specs, stats). */
function PairEditor({ name, initial, keys, placeholders }: { name: string; initial: Record<string, string>[]; keys: [string, string]; placeholders: [string, string] }) {
  const [rows, setRows] = useState(initial.length ? initial : [{ [keys[0]]: "", [keys[1]]: "" }]);
  const set = (i: number, k: string, v: string) => setRows((p) => p.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={JSON.stringify(rows.filter((r) => r[keys[0]]?.trim() && r[keys[1]]?.trim()))} />
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <input value={r[keys[0]] ?? ""} onChange={(e) => set(i, keys[0], e.target.value)} placeholder={placeholders[0]} className={cn(adminInput, "w-2/5")} />
          <input value={r[keys[1]] ?? ""} onChange={(e) => set(i, keys[1], e.target.value)} placeholder={placeholders[1]} className={adminInput} />
          <button type="button" onClick={() => setRows((p) => p.filter((_, k) => k !== i))} className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setRows((p) => [...p, { [keys[0]]: "", [keys[1]]: "" }])} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline">
        <Plus className="size-4" /> Add row
      </button>
    </div>
  );
}

function SlugFields({ name, slug, errors, isNew }: { name?: string; slug?: string; errors: Record<string, string>; isNew: boolean }) {
  const [n, setN] = useState(name ?? "");
  const [s, setS] = useState(slug ?? "");
  const [touched, setTouched] = useState(!isNew);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Name *" error={errors.name}>
        <input
          name="name"
          value={n}
          onChange={(e) => {
            setN(e.target.value);
            if (!touched) setS(slugify(e.target.value));
          }}
          required
          aria-invalid={!!errors.name}
          className={adminInput}
        />
      </Field>
      <Field label="URL slug *" error={errors.slug} hint="Used in the page address">
        <input
          name="slug"
          value={s}
          onChange={(e) => {
            setTouched(true);
            setS(slugify(e.target.value));
          }}
          required
          aria-invalid={!!errors.slug}
          className={adminInput}
        />
      </Field>
    </div>
  );
}

/* ---------------- product ---------------- */
export function ProductForm({ product, categories }: { product: Product | null; categories: Category[] }) {
  const [state, action] = useActionState(saveProduct.bind(null, product?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Card title="Basics">
          <div className="space-y-4">
            <SlugFields name={v?.name ?? product?.name} slug={v?.slug ?? product?.slug} errors={e} isNew={!product} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category" error={e.category_id}>
                <select name="category_id" defaultValue={v?.category_id ?? product?.category_id ?? ""} className={adminInput}>
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="SKU" error={e.sku}>
                <input name="sku" defaultValue={v?.sku ?? product?.sku ?? ""} className={adminInput} />
              </Field>
            </div>
            <Field label="Short description" error={e.short_description} hint="Shown on product cards (one line)">
              <input name="short_description" defaultValue={v?.short_description ?? product?.short_description ?? ""} className={adminInput} />
            </Field>
            <Field label="Full description" error={e.description}>
              <textarea name="description" rows={5} defaultValue={v?.description ?? product?.description ?? ""} className={textarea} />
            </Field>
          </div>
        </Card>
        <Card title="Images">
          <ImageUploader name="images" folder="products" defaultValue={product?.images ?? []} />
          {e.images && <p className="mt-2 text-xs text-rose-600">{e.images}</p>}
        </Card>
        <Card title="Key features">
          <ListEditor name="features" initial={product?.features ?? []} placeholder="e.g. 3 hrs battery backup" />
        </Card>
        <Card title="Specifications">
          <PairEditor name="specs" initial={(product?.specs ?? []) as Spec[]} keys={["label", "value"]} placeholders={["Label (e.g. Material)", "Value (e.g. ACP)"]} />
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Pricing">
          <div className="space-y-4">
            <Field label="Price (₹, excl. GST)" error={e.price} hint="Leave empty for “Price on request”">
              <input name="price" type="number" min={0} step="0.01" defaultValue={v?.price ?? product?.price ?? ""} className={adminInput} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unit" error={e.unit}>
                <input name="unit" defaultValue={v?.unit ?? product?.unit ?? "piece"} className={adminInput} />
              </Field>
              <Field label="Min. order" error={e.min_order_qty}>
                <input name="min_order_qty" type="number" min={1} defaultValue={v?.min_order_qty ?? product?.min_order_qty ?? 1} className={adminInput} />
              </Field>
            </div>
          </div>
        </Card>
        <Card title="Visibility">
          <div className="space-y-4">
            <Check name="is_active" label="Show on website" defaultChecked={product?.is_active ?? true} />
            <Check name="is_featured" label="Featured on home page" defaultChecked={product?.is_featured ?? false} />
            <Field label="Badge" hint="e.g. Best Seller, New, IP65">
              <input name="badge" defaultValue={v?.badge ?? product?.badge ?? ""} className={adminInput} />
            </Field>
            <Field label="Sort order">
              <input name="sort_order" type="number" defaultValue={v?.sort_order ?? product?.sort_order ?? 0} className={adminInput} />
            </Field>
          </div>
        </Card>
        <div className="space-y-3 xl:sticky xl:top-6">
          <FormMessage state={state} />
          <SubmitButton className="w-full">{product ? "Save changes" : "Create product"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

/* ---------------- category ---------------- */
export function CategoryForm({ category }: { category: Category | null }) {
  const [state, action] = useActionState(saveCategory.bind(null, category?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <Card>
        <div className="space-y-4">
          <SlugFields name={v?.name ?? category?.name} slug={v?.slug ?? category?.slug} errors={e} isNew={!category} />
          <Field label="Tagline" error={e.tagline}>
            <input name="tagline" defaultValue={v?.tagline ?? category?.tagline ?? ""} className={adminInput} />
          </Field>
          <Field label="Description" error={e.description}>
            <textarea name="description" rows={3} defaultValue={v?.description ?? category?.description ?? ""} className={textarea} />
          </Field>
          <Field label="Image (optional)" hint="If empty, a generated sign illustration is shown">
            <ImageUploader name="image_url" folder="categories" multiple={false} defaultValue={category?.image_url ? [category.image_url] : []} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sort order">
              <input name="sort_order" type="number" defaultValue={v?.sort_order ?? category?.sort_order ?? 0} className={adminInput} />
            </Field>
            <div className="flex items-end pb-2">
              <Check name="is_active" label="Show on website" defaultChecked={category?.is_active ?? true} />
            </div>
          </div>
        </div>
      </Card>
      <FormMessage state={state} />
      <SubmitButton>{category ? "Save changes" : "Create category"}</SubmitButton>
    </form>
  );
}

/* ---------------- client ---------------- */
export function ClientForm({ client }: { client: Client | null }) {
  const [state, action] = useActionState(saveClient.bind(null, client?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} className="max-w-2xl space-y-6">
      <Card>
        <div className="space-y-4">
          <Field label="Name *" error={e.name}>
            <input name="name" defaultValue={v?.name ?? client?.name ?? ""} required className={adminInput} />
          </Field>
          <Field label="Website" error={e.website}>
            <input name="website" defaultValue={v?.website ?? client?.website ?? ""} className={adminInput} placeholder="https://" />
          </Field>
          <Field label="Logo (optional)" hint="Without a logo, initials are shown">
            <ImageUploader name="logo_url" folder="clients" multiple={false} defaultValue={client?.logo_url ? [client.logo_url] : []} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sort order">
              <input name="sort_order" type="number" defaultValue={v?.sort_order ?? client?.sort_order ?? 0} className={adminInput} />
            </Field>
            <div className="flex items-end pb-2">
              <Check name="is_active" label="Show on website" defaultChecked={client?.is_active ?? true} />
            </div>
          </div>
        </div>
      </Card>
      <FormMessage state={state} />
      <SubmitButton>{client ? "Save changes" : "Add client"}</SubmitButton>
    </form>
  );
}

/* ---------------- testimonial ---------------- */
export function TestimonialForm({ testimonial }: { testimonial: Testimonial | null }) {
  const [state, action] = useActionState(saveTestimonial.bind(null, testimonial?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  return (
    <form action={action} className="max-w-2xl space-y-6">
      <Card>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *" error={e.name}>
              <input name="name" defaultValue={v?.name ?? testimonial?.name ?? ""} required className={adminInput} />
            </Field>
            <Field label="Role" error={e.role}>
              <input name="role" defaultValue={v?.role ?? testimonial?.role ?? ""} className={adminInput} placeholder="Facility Manager" />
            </Field>
            <Field label="Company / location" error={e.company}>
              <input name="company" defaultValue={v?.company ?? testimonial?.company ?? ""} className={adminInput} />
            </Field>
            <Field label="Rating" error={e.rating}>
              <select name="rating" defaultValue={v?.rating ?? testimonial?.rating ?? 5} className={adminInput}>
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {"★".repeat(r)} ({r})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Quote *" error={e.quote}>
            <textarea name="quote" rows={4} defaultValue={v?.quote ?? testimonial?.quote ?? ""} required className={textarea} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sort order">
              <input name="sort_order" type="number" defaultValue={v?.sort_order ?? testimonial?.sort_order ?? 0} className={adminInput} />
            </Field>
            <div className="flex items-end pb-2">
              <Check name="is_active" label="Show on website" defaultChecked={testimonial?.is_active ?? true} />
            </div>
          </div>
          <input type="hidden" name="avatar_url" value={testimonial?.avatar_url ?? ""} />
        </div>
      </Card>
      <FormMessage state={state} />
      <SubmitButton>{testimonial ? "Save changes" : "Add testimonial"}</SubmitButton>
    </form>
  );
}

/* ---------------- hero slide ---------------- */
export function HeroSlideForm({ slide }: { slide: HeroSlide | null }) {
  const [state, action] = useActionState(saveHeroSlide.bind(null, slide?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  const fit = v?.fit ?? slide?.fit ?? "cover";
  return (
    <form action={action} className="max-w-2xl space-y-6">
      <Card>
        <div className="space-y-4">
          <Field label="Image *" error={e.image_url} hint="Square images work best, at least 1000 × 1000 px. The image is shown inside the circle on the home page.">
            <ImageUploader name="image_url" folder="hero" multiple={false} defaultValue={slide?.image_url ? [slide.image_url] : []} />
          </Field>
          <Field label="How to fit the image" error={e.fit}>
            <select name="fit" defaultValue={fit} className={adminInput}>
              <option value="cover">Fill the circle (photos)</option>
              <option value="contain">Show whole image (cut-out product PNGs)</option>
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Label (optional)" error={e.caption} hint="Small tag on the slide, e.g. “LED Exit Lights”">
              <input name="caption" maxLength={60} defaultValue={v?.caption ?? slide?.caption ?? ""} className={adminInput} />
            </Field>
            <Field label="Image description" error={e.alt} hint="For Google and screen readers">
              <input name="alt" maxLength={160} defaultValue={v?.alt ?? slide?.alt ?? ""} className={adminInput} placeholder="Photoluminescent fire exit sign" />
            </Field>
          </div>
          <Check name="is_active" label="Show on website" defaultChecked={slide?.is_active ?? true} />
        </div>
      </Card>
      <FormMessage state={state} />
      <SubmitButton>{slide ? "Save changes" : "Add slide"}</SubmitButton>
    </form>
  );
}

/* ---------------- settings ---------------- */
export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action] = useActionState(saveSettings, initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  const val = (k: keyof SiteSettings) => v?.[k] ?? String(settings[k] ?? "");
  const input = (k: keyof SiteSettings, label: string, hint?: string, placeholder?: string) => (
    <Field label={label} error={e[k]} hint={hint}>
      <input name={k} defaultValue={val(k)} aria-invalid={!!e[k]} className={adminInput} placeholder={placeholder} />
    </Field>
  );
  return (
    <form action={action} className="grid max-w-5xl gap-6 lg:grid-cols-2">
      <Card title="Contact details">
        <div className="space-y-4">
          {input("phone", "Phone *")}
          {input("whatsapp", "WhatsApp number *", "Digits with country code, e.g. 919876543210")}
          {input("email", "Email *")}
          <Field label="Address *" error={e.address}>
            <textarea name="address" rows={3} defaultValue={val("address")} className={textarea} />
          </Field>
          {input("map_query", "Google Maps search text", "Used for the “Get directions” link")}
          {input("hours", "Business hours")}
        </div>
      </Card>
      <div className="space-y-6">
        <Card title="Website">
          <div className="space-y-4">
            {input("announcement", "Top bar announcement")}
            {input("catalog_url", "Catalogue PDF URL", undefined, "https://")}
          </div>
        </Card>
        <Card title="Social links">
          <div className="space-y-4">
            {input("facebook_url", "Facebook", undefined, "https://facebook.com/…")}
            {input("instagram_url", "Instagram", undefined, "https://instagram.com/…")}
            {input("linkedin_url", "LinkedIn", undefined, "https://linkedin.com/company/…")}
            {input("youtube_url", "YouTube", undefined, "https://youtube.com/@…")}
          </div>
        </Card>
        <Card title="Homepage stats">
          <PairEditor name="stats" initial={settings.stats as unknown as Record<string, string>[]} keys={["value", "label"]} placeholders={["500+", "Happy customers"]} />
        </Card>
      </div>
      <div className="flex items-center gap-3 lg:col-span-2">
        <SubmitButton>Save settings</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}

/* ---------------- leads ---------------- */
export function LeadUpdateForm({ lead }: { lead: Lead }) {
  const [state, action] = useActionState(updateLead.bind(null, lead.id), initialActionState);
  return (
    <form action={action} className="space-y-4">
      <Field label="Status">
        <select name="status" defaultValue={lead.status} className={adminInput}>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Internal notes" hint="Only visible to admins">
        <textarea name="notes" rows={6} defaultValue={lead.notes ?? ""} className={textarea} placeholder="Called on Monday, sent quote #…" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Save</SubmitButton>
    </form>
  );
}

export function NewLeadForm() {
  const [state, action] = useActionState(createLead, initialActionState);
  const e = state.errors ?? {};
  const v = state.values ?? {};
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name *" error={e.name}>
            <input name="name" defaultValue={v.name} required className={adminInput} />
          </Field>
          <Field label="Phone *" error={e.phone}>
            <input name="phone" defaultValue={v.phone} required className={adminInput} />
          </Field>
          <Field label="Email" error={e.email}>
            <input name="email" defaultValue={v.email} className={adminInput} />
          </Field>
          <Field label="Company">
            <input name="company" defaultValue={v.company} className={adminInput} />
          </Field>
          <Field label="City">
            <input name="city" defaultValue={v.city} className={adminInput} />
          </Field>
          <Field label="Subject">
            <input name="subject" defaultValue={v.subject} className={adminInput} />
          </Field>
          <Field label="Message / requirement" className="sm:col-span-2">
            <textarea name="message" rows={3} defaultValue={v.message} className={textarea} />
          </Field>
          <Field label="Internal notes" className="sm:col-span-2">
            <textarea name="notes" rows={3} defaultValue={v.notes} className={textarea} />
          </Field>
        </div>
      </Card>
      <FormMessage state={state} />
      <SubmitButton>Create lead</SubmitButton>
    </form>
  );
}

/* ---------------- order ---------------- */
type ProductOption = Pick<Product, "id" | "name" | "price">;
type Prefill = Partial<Pick<Order, "lead_id" | "customer_name" | "phone" | "email" | "company" | "shipping_address">> & { items?: OrderItem[] };

export function OrderForm({ order, products, prefill }: { order: Order | null; products: ProductOption[]; prefill?: Prefill }) {
  const [state, action] = useActionState(saveOrder.bind(null, order?.id ?? null), initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  const src = order ?? prefill ?? {};
  const [items, setItems] = useState<OrderItem[]>(
    order?.order_items?.length ? order.order_items : prefill?.items?.length ? prefill.items : [{ product_id: null, product_name: "", quantity: 1, unit_price: 0 }],
  );
  const [taxRate, setTaxRate] = useState(Number(v?.tax_rate ?? order?.tax_rate ?? 18));
  const [shipping, setShipping] = useState(Number(v?.shipping_fee ?? order?.shipping_fee ?? 0));

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unit_price) || 0), 0);
    const tax = (subtotal * (taxRate || 0)) / 100;
    return { subtotal, tax, total: subtotal + tax + (shipping || 0) };
  }, [items, taxRate, shipping]);

  const setItem = (i: number, patch: Partial<OrderItem>) => setItems((p) => p.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const str = (k: string, fallback?: string | null) => v?.[k] ?? fallback ?? "";

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <input type="hidden" name="lead_id" value={str("lead_id", src.lead_id)} />
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ ...i, quantity: Number(i.quantity) || 0, unit_price: Number(i.unit_price) || 0 })))} />
      <div className="space-y-6">
        <Card title="Customer">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name *" error={e.customer_name}>
              <input name="customer_name" defaultValue={str("customer_name", src.customer_name)} required className={adminInput} />
            </Field>
            <Field label="Company">
              <input name="company" defaultValue={str("company", src.company)} className={adminInput} />
            </Field>
            <Field label="Phone">
              <input name="phone" defaultValue={str("phone", src.phone)} className={adminInput} />
            </Field>
            <Field label="Email">
              <input name="email" defaultValue={str("email", src.email)} className={adminInput} />
            </Field>
            <Field label="GSTIN" error={e.gstin}>
              <input name="gstin" defaultValue={str("gstin", order?.gstin)} className={cn(adminInput, "uppercase")} maxLength={15} />
            </Field>
            <Field label="Expected dispatch">
              <input name="expected_dispatch" type="date" defaultValue={str("expected_dispatch", order?.expected_dispatch)} className={adminInput} />
            </Field>
            <Field label="Billing address">
              <textarea name="billing_address" rows={3} defaultValue={str("billing_address", order?.billing_address)} className={textarea} />
            </Field>
            <Field label="Shipping address">
              <textarea name="shipping_address" rows={3} defaultValue={str("shipping_address", src.shipping_address)} className={textarea} />
            </Field>
          </div>
        </Card>
        <Card title="Items" padded={false}>
          <div className="divide-y divide-ink-100">
            {items.map((item, i) => (
              <div key={i} className="grid gap-2 p-4 sm:grid-cols-[1fr_90px_120px_110px_40px] sm:items-end">
                <Field label={i === 0 ? "Product" : ""}>
                  <input
                    list="order-products"
                    value={item.product_name}
                    onChange={(ev) => {
                      const match = products.find((p) => p.name === ev.target.value);
                      setItem(i, {
                        product_name: ev.target.value,
                        product_id: match?.id ?? null,
                        ...(match?.price != null && !item.unit_price ? { unit_price: Number(match.price) } : {}),
                      });
                    }}
                    placeholder="Pick a product or type a custom item"
                    className={adminInput}
                  />
                </Field>
                <Field label={i === 0 ? "Qty" : ""}>
                  <input type="number" min={1} value={item.quantity} onChange={(ev) => setItem(i, { quantity: Number(ev.target.value) })} className={adminInput} />
                </Field>
                <Field label={i === 0 ? "Unit price ₹" : ""}>
                  <input type="number" min={0} step="0.01" value={item.unit_price} onChange={(ev) => setItem(i, { unit_price: Number(ev.target.value) })} className={adminInput} />
                </Field>
                <p className="flex h-10 items-center justify-end text-sm font-semibold text-brand-900">{formatINR((Number(item.quantity) || 0) * (Number(item.unit_price) || 0))}</p>
                <button type="button" onClick={() => setItems((p) => (p.length > 1 ? p.filter((_, k) => k !== i) : p))} className="grid size-10 place-items-center rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove item">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
          <datalist id="order-products">
            {products.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>
          <div className="border-t border-ink-100 p-4">
            <button type="button" onClick={() => setItems((p) => [...p, { product_id: null, product_name: "", quantity: 1, unit_price: 0 }])} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline">
              <Plus className="size-4" /> Add item
            </button>
            {e.items && <p className="mt-2 text-xs font-medium text-rose-600">{e.items}</p>}
          </div>
        </Card>
        <Card title="Notes">
          <textarea name="notes" rows={3} defaultValue={str("notes", order?.notes)} className={textarea} />
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Status">
          <div className="space-y-4">
            <Field label="Order status">
              <select name="status" defaultValue={str("status", order?.status ?? "pending")} className={adminInput}>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Payment status">
              <select name="payment_status" defaultValue={str("payment_status", order?.payment_status ?? "unpaid")} className={adminInput}>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount paid ₹">
              <input name="amount_paid" type="number" min={0} step="0.01" defaultValue={str("amount_paid", String(order?.amount_paid ?? 0))} className={adminInput} />
            </Field>
          </div>
        </Card>
        <Card title="Totals">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-500">Subtotal</span>
              <span className="font-semibold">{formatINR(totals.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <label className="text-ink-500" htmlFor="tax_rate">
                GST %
              </label>
              <input id="tax_rate" name="tax_rate" type="number" min={0} max={100} step="0.01" value={taxRate} onChange={(ev) => setTaxRate(Number(ev.target.value))} className={cn(adminInput, "h-9 w-24 text-right")} />
            </div>
            <div className="flex justify-between">
              <span className="text-ink-500">GST amount</span>
              <span className="font-semibold">{formatINR(totals.tax)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <label className="text-ink-500" htmlFor="shipping_fee">
                Shipping ₹
              </label>
              <input id="shipping_fee" name="shipping_fee" type="number" min={0} step="0.01" value={shipping} onChange={(ev) => setShipping(Number(ev.target.value))} className={cn(adminInput, "h-9 w-28 text-right")} />
            </div>
            <div className="flex justify-between border-t border-ink-200 pt-3 text-base">
              <span className="font-bold text-brand-900">Total</span>
              <span className="font-display font-extrabold text-brand-900">{formatINR(totals.total)}</span>
            </div>
            <p className="text-xs text-ink-400">Totals are recalculated on the server when saved.</p>
          </div>
        </Card>
        <div className="space-y-3 xl:sticky xl:top-6">
          <FormMessage state={state} />
          <SubmitButton className="w-full">{order ? "Save order" : "Create order"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
