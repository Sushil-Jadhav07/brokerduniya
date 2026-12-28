import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { Dialog as D } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [at, setAt] = useState<number | null>(null), touch = useRef(0), n = images.length;
  const go = (d: number) => setAt((i) => (i === null ? i : (i + d + n) % n));
  useEffect(() => {
    if (at === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") setAt((i) => ((i ?? 0) + 1) % n); if (e.key === "ArrowLeft") setAt((i) => ((i ?? 0) - 1 + n) % n); };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [at, n]);
  const rest = images.slice(1, 5);
  return (
    <>
      <div className={cn("relative grid gap-2 overflow-hidden rounded-2xl", rest.length >= 4 ? "md:grid-cols-4 md:grid-rows-2" : rest.length >= 2 ? "md:grid-cols-3 md:grid-rows-2" : "")}>
        {[images[0], ...rest].map((s, i) => (rest.length >= 4 || i < 3) && (
          <button key={s + i} type="button" onClick={() => setAt(i)} aria-label={`Open photo ${i + 1} of ${n}`} className={cn("group relative block focus-visible:-outline-offset-4", i === 0 ? "md:col-span-2 md:row-span-2" : "hidden md:block")}>
            <Photo src={s} alt={i === 0 ? title : ""} priority={i === 0} className={i === 0 ? "aspect-[4/3] md:aspect-auto md:h-[min(56vh,500px)]" : "h-full"} sizes={i === 0 ? "(min-width:768px) 640px, 100vw" : "320px"} />
          </button>
        ))}
        <Button variant="light" size="sm" className="absolute bottom-3 right-3 shadow-card" onClick={() => setAt(0)}><Images />{n > 1 ? `View all ${n} photos` : "View photo"}</Button>
      </div>
      <D.Root open={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <D.Portal><D.Overlay className="anim-fade fixed inset-0 z-50 bg-[#090813]" />
          <D.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col text-white outline-none" onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
            <div className="flex items-center justify-between px-4 py-3"><D.Title className="truncate text-sm font-semibold">{title}</D.Title><div className="flex items-center gap-4 text-sm"><span className="tnum">{(at ?? 0) + 1} of {n}</span><D.Close aria-label="Close photos" className="flex size-10 items-center justify-center rounded-lg hover:bg-white/10"><X /></D.Close></div></div>
            <div className="relative min-h-0 flex-1">{at !== null && <Photo src={images[at]} alt={`${title}, photo ${at + 1}`} fit="contain" className="size-full bg-transparent" sizes="100vw" />}
              {n > 1 && [-1, 1].map((d) => <button key={d} type="button" aria-label={d < 0 ? "Previous photo" : "Next photo"} onClick={() => go(d)} className={cn("absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 hover:bg-black/70", d < 0 ? "left-3" : "right-3")}>{d < 0 ? <ChevronLeft /> : <ChevronRight />}</button>)}</div>
            <div className="no-scrollbar flex justify-start gap-2 overflow-x-auto p-4 md:justify-center">{images.map((s, i) => <button key={s + i} type="button" aria-label={`Photo ${i + 1}`} aria-current={i === at} onClick={() => setAt(i)} className={cn("shrink-0 overflow-hidden rounded-md opacity-55 hover:opacity-100", i === at && "opacity-100 ring-2 ring-white")}><Photo src={s} alt="" className="h-14 w-20" sizes="80px" /></button>)}</div>
          </D.Content></D.Portal>
      </D.Root>
    </>
  );
}
