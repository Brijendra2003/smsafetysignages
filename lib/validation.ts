import { z } from "zod";
import { LEAD_SOURCES } from "./types";

export const phoneRegex = /^[+]?[\d\s-]{10,15}$/;

const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal("")).transform((v) => v || null);

export const quoteItemSchema = z.object({
  product_id: z.string().max(64),
  name: z.string().max(200),
  slug: z.string().max(200),
  quantity: z.coerce.number().int().min(1).max(100000),
});

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone / WhatsApp number"),
  email: z.string().trim().email("Enter a valid email").max(160).optional().or(z.literal("")).transform((v) => v || null),
  company: optional(160),
  city: optional(120),
  subject: optional(160),
  message: optional(2000),
  source: z.enum(LEAD_SOURCES).default("contact"),
  items: z.array(quoteItemSchema).max(50).default([]),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
