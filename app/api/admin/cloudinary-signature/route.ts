import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { cloudinaryServerEnv, isCloudinaryConfigured } from "@/lib/env";

// Signs a browser → Cloudinary upload. The API secret never leaves the server.
export async function POST(request: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add the CLOUDINARY_* variables to .env.local, or paste an image URL instead." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { folder?: string };
  const sub = String(body.folder ?? "misc").replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "misc";
  const { cloudName, apiKey, apiSecret, folder: base } = cloudinaryServerEnv();
  const folder = `${base.replace(/[^a-z0-9_/-]/gi, "")}/${sub}`;
  const timestamp = Math.round(Date.now() / 1000);
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");

  return NextResponse.json({ cloudName, apiKey, timestamp, signature, folder });
}
