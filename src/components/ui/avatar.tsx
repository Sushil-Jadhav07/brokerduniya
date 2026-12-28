import { initials } from "@/lib/format";
import { photoSource } from "@/components/shared/photo";
import { cn } from "@/lib/utils";

const HUES = ["bg-[#dbd8ed] text-[#251d57]", "bg-[#f7e8cb] text-[#7a500c]", "bg-[#dfe8f3] text-[#2b5381]", "bg-[#f3dfe2] text-[#863a49]"];
export function Avatar({ name, photo, className, online }: { name: string; photo?: string; className?: string; online?: boolean }) {
  return (
    <span className={cn("relative inline-flex size-10 shrink-0 text-sm", className)}>
      {photo ? <img {...photoSource(photo)} sizes="80px" alt="" width={160} height={160} loading="lazy" decoding="async" className="size-full rounded-full object-cover" />
        : <span aria-hidden className={cn("flex size-full items-center justify-center rounded-full font-bold", HUES[name.length % 4])}>{initials(name)}</span>}
      {online !== undefined && <span className={cn("absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-white", online ? "bg-[#1f9d63]" : "bg-[#a3a0b5]")} aria-hidden />}
    </span>
  );
}
