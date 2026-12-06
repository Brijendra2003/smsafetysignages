"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * next/image with a shimmer placeholder until the bytes arrive, a soft fade-in,
 * and a graceful fallback if the image fails (common on flaky mobile data).
 */
export function SmartImage({ className, wrapperClassName, alt, ...props }: ImageProps & { wrapperClassName?: string }) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div className={cn("relative overflow-hidden", state === "loading" && "skeleton", wrapperClassName)}>
      {state === "error" ? (
        <div className="absolute inset-0 grid place-items-center bg-ink-100 text-ink-400">
          <ImageOff className="size-6" aria-hidden />
          <span className="sr-only">{alt}</span>
        </div>
      ) : (
        <Image
          alt={alt}
          {...props}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn("transition-opacity duration-500", state === "loaded" ? "opacity-100" : "opacity-0", className)}
        />
      )}
    </div>
  );
}
