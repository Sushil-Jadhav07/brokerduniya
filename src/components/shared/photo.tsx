import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Seed photos are file names in /public/images, with a small copy in /public/images/sm. Uploads are data URLs. */
export function photoSource(src: string) {
  if (/^(data:|blob:|https?:|\/)/.test(src)) return { src };
  return { src: `/images/${src}`, srcSet: `/images/sm/${src} 640w, /images/${src} 1280w` };
}
export function Photo({ src, alt, className, sizes = "(min-width: 1024px) 33vw, 100vw", priority, fit = "cover" }: { src?: string; alt: string; className?: string; sizes?: string; priority?: boolean; fit?: "cover" | "contain" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("relative block overflow-hidden bg-[#dcdbe6]", className)}>
      {src && !failed ? (
        <img {...photoSource(src)} alt={alt} sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" onError={() => setFailed(true)} className={cn("absolute inset-0 size-full", fit === "cover" ? "object-cover" : "object-contain")} />
      ) : (
        <span className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground"><ImageOff className="size-5" />No photo</span>
      )}
    </span>
  );
}
