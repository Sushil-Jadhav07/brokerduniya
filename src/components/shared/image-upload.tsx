import { ImagePlus, Star, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { fileToPreview } from "@/lib/images";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export function ImageUpload({ images, onChange, max = 8, error }: { images: string[]; onChange: (v: string[]) => void; max?: number; error?: string }) {
  const id = useId();
  const [drag, setDrag] = useState(false), [busy, setBusy] = useState(false);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    const room = max - images.length;
    if (files.length > room) toast.warning(`You can add up to ${max} photos. Extra files were skipped.`);
    setBusy(true);
    const out: string[] = [];
    for (const f of Array.from(files).slice(0, Math.max(0, room))) try { out.push(await fileToPreview(f)); } catch (e) { toast.error((e as Error).message); }
    setBusy(false); if (out.length) onChange([...images, ...out]);
  }
  return (
    <div>
      <label htmlFor={id} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); void add(e.dataTransfer.files); }}
        className={cn("flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-input bg-[#f9f8fb] px-4 py-8 text-center transition-colors hover:border-ring has-focus-visible:outline-2 has-focus-visible:outline-ring", drag && "border-ring bg-accent", error && "border-destructive")}>
        <ImagePlus className="size-6 text-ring" /><span className="mt-2 text-sm font-semibold">{busy ? "Preparing previews…" : "Choose photos or drop them here"}</span>
        <span className="mt-1 text-[13px] text-muted-foreground">JPG, PNG or WebP, up to {max} photos. They stay in this browser.</span>
        <input id={id} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
      </label>
      {error && <p className="mt-1.5 text-[13px] font-medium text-destructive">{error}</p>}
      {images.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((s, i) => (
            <li key={`${i}-${s.slice(-24)}`} className="relative">
              <Photo src={s} alt={`Photo ${i + 1}`} className="aspect-[4/3] rounded-lg" sizes="160px" />
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(images.filter((_, x) => x !== i))} className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-md bg-white/95 shadow-card hover:bg-white"><X className="size-4" /></button>
              {i === 0 ? <span className="absolute bottom-1.5 left-1.5 rounded bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-white">Cover</span>
                : <button type="button" onClick={() => onChange([s, ...images.filter((_, x) => x !== i)])} className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-white/95 px-1.5 py-0.5 text-[11px] font-semibold"><Star className="size-3" />Make cover</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
