import { Link, useParams } from "react-router";
import credits from "@/data/photo-credits.json";
import { PageHeader } from "@/components/shared/bits";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/not-found";
export default function InfoPage() {
  const { slug = "" } = useParams(), db = useDB(), page = db.content.pages.find((p) => p.slug === slug);
  if (!page && slug !== "credits") return <NotFound />;
  const names = [...new Set(credits.map((c) => c.photographer))].sort();
  return <div className="wrap-page grid gap-8 pt-10 md:grid-cols-[200px_1fr]"><nav aria-label="Information" className="flex flex-wrap gap-x-4 gap-y-1 md:flex-col">{[...db.content.pages, { slug: "credits", title: "Photo credits" }].map((p) => <Link key={p.slug} to={`/info/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined} className={cn("py-1 text-sm font-semibold text-muted-foreground hover:text-foreground", p.slug === slug && "text-primary underline decoration-brass decoration-2 underline-offset-4")}>{p.title}</Link>)}</nav>
    <article className="max-w-[68ch]"><PageHeader title={page?.title ?? "Photo credits"} />{page ? page.body.split(/\n\n+/).map((x) => <p key={x} className="mb-4 whitespace-pre-line text-[#393843]">{x}</p>) : <><p className="mb-5 text-[#393843]">Photos are from Unsplash, used under the Unsplash License. Portraits are stock photos and are not real brokers. With thanks to:</p><ul className="columns-2 gap-8 text-sm md:columns-3">{names.map((n) => <li key={n} className="py-1">{n}</li>)}</ul></>}</article></div>;
}
