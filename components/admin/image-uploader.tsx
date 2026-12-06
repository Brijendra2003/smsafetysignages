"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2, UploadCloud } from "lucide-react";
import { cldUrl, cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { adminInput } from "./ui";

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml,image/avif";

type Upload = { id: number; name: string; progress: number };

async function uploadToCloudinary(file: File, folder: string, onProgress: (p: number) => void) {
  const sigRes = await fetch("/api/admin/cloudinary-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  const sig = await sigRes.json();
  if (!sigRes.ok) throw new Error(sig.error || "Could not sign upload");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("timestamp", String(sig.timestamp));
  body.append("signature", sig.signature);
  body.append("folder", sig.folder);

  // XHR (not fetch) so we can show real upload progress on slow connections.
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) resolve(res.secure_url);
        else reject(new Error(res.error?.message || "Upload failed"));
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error. Check your connection and retry."));
    xhr.send(body);
  });
}

/** Multi-image uploader. Value is serialised to a hidden input (JSON array, or a plain string when single). */
export function ImageUploader({ name, folder, defaultValue = [], multiple = true, max = 12 }: { name: string; folder: string; defaultValue?: string[]; multiple?: boolean; max?: number }) {
  const [images, setImages] = useState<string[]>(defaultValue);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const limit = multiple ? max : 1;

  const add = (src: string) => setImages((prev) => (multiple ? [...prev, src].slice(0, limit) : [src]));

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).slice(0, limit - (multiple ? images.length : 0) || 1);
    await Promise.all(
      list.map(async (file) => {
        if (file.size > MAX_BYTES) return setError(`${file.name} is larger than 8 MB.`);
        const id = Math.random();
        setUploads((u) => [...u, { id, name: file.name, progress: 0 }]);
        try {
          const src = await uploadToCloudinary(file, folder, (p) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: p } : x))));
          add(src);
        } catch (e) {
          setError(e instanceof Error ? e.message : "Upload failed");
        } finally {
          setUploads((u) => u.filter((x) => x.id !== id));
        }
      }),
    );
    if (input.current) input.current.value = "";
  }

  const move = (i: number, dir: -1 | 1) =>
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <input type="hidden" name={name} value={multiple ? JSON.stringify(images) : images[0] ?? ""} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => (
          <div key={src + i} className="group relative aspect-square overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
            <Image src={cldUrl(src, 300)} alt="" fill sizes="150px" className="object-contain p-1" unoptimized={!src.includes("res.cloudinary.com")} />
            {multiple && i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand-900 px-1.5 py-0.5 text-[10px] font-bold text-white">Cover</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-gradient-to-t from-black/60 p-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              {multiple && (
                <>
                  <button type="button" onClick={() => move(i, -1)} className="rounded bg-white/90 p-1" aria-label="Move left">
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="rounded bg-white/90 p-1" aria-label="Move right">
                    <ArrowRight className="size-3.5" />
                  </button>
                </>
              )}
              <button type="button" onClick={() => setImages((p) => p.filter((_, k) => k !== i))} className="rounded bg-white/90 p-1 text-rose-600" aria-label="Remove image">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        {uploads.map((u) => (
          <div key={u.id} className="skeleton relative flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-ink-200 p-2 text-center">
            <Spinner className="size-5 text-accent-500" />
            <span className="line-clamp-1 text-[10px] text-ink-600">{u.name}</span>
            <div className="h-1 w-4/5 overflow-hidden rounded-full bg-white">
              <div className="h-full bg-accent-500 transition-all" style={{ width: `${u.progress}%` }} />
            </div>
          </div>
        ))}
        {images.length + uploads.length < limit && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => (e.preventDefault(), setDrag(true))}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-xs font-medium transition",
              drag ? "border-accent-500 bg-accent-50 text-accent-700" : "border-ink-300 text-ink-500 hover:border-accent-400 hover:text-accent-600",
            )}
          >
            {drag ? <UploadCloud className="size-6" /> : <ImagePlus className="size-6" />}
            Upload
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={ACCEPT} multiple={multiple} className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      <div className="mt-3 flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className={cn(adminInput, "pl-9")} />
        </div>
        <button
          type="button"
          onClick={() => {
            if (/^https?:\/\//.test(url.trim())) {
              add(url.trim());
              setUrl("");
            } else setError("Enter a full URL starting with https://");
          }}
          className="h-10 rounded-lg border border-ink-200 px-3 text-sm font-semibold hover:bg-ink-50"
        >
          Add
        </button>
      </div>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
      <p className="mt-1 text-xs text-ink-500">PNG, JPG, WebP, SVG or AVIF, up to 8 MB.{multiple && " First image is the cover."}</p>
    </div>
  );
}
