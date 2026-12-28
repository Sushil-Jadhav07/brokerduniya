import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
import type { ContentPage } from "@/types";
function PageEditor({ page }: { page: ContentPage }) {
  const [p, setP] = useState(page);
  return <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!p.title.trim() || !p.body.trim()) return void toast.error("A page needs a title and some text."); adminService.savePage(p); toast.success("Page published"); }}><Field label="Page title"><Input value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} /></Field><Field label="Text" hint="Leave a blank line between paragraphs."><Textarea value={p.body} onChange={(e) => setP({ ...p, body: e.target.value })} className="min-h-64" /></Field><div className="flex gap-2"><Button type="submit">Publish page</Button><Button asChild variant="outline"><Link to={`/info/${p.slug}`}>View page<ExternalLink /></Link></Button></div></form>;
}
export default function Page() {
  const db = useDB(), c = db.content, [h, setH] = useState({ heroTitle: c.heroTitle, heroText: c.heroText, announcement: c.announcement }), [slug, setSlug] = useState(c.pages[0].slug);
  return <><PageHeader title="Content" body="Edits go live for customers in this demo as soon as you publish."><Button asChild variant="outline"><Link to="/">View homepage<ExternalLink /></Link></Button></PageHeader><div className="grid gap-5 xl:grid-cols-2"><Panel className="h-fit"><PanelHeader title="Homepage" /><form className="space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); if (!h.heroTitle.trim()) return void toast.error("The homepage needs a headline."); adminService.saveContent(h); toast.success("Homepage published"); }}><Field label="Headline" hint={`${h.heroTitle.length} of 45 characters`}><Input value={h.heroTitle} maxLength={45} onChange={(e) => setH({ ...h, heroTitle: e.target.value })} /></Field><Field label="Supporting text"><Textarea value={h.heroText} maxLength={160} onChange={(e) => setH({ ...h, heroText: e.target.value })} /></Field><Field label="Announcement bar" optional hint="Shown at the top of every customer page. Leave empty to hide it."><Input value={h.announcement} maxLength={120} onChange={(e) => setH({ ...h, announcement: e.target.value })} /></Field><Button type="submit">Publish homepage</Button></form></Panel><Panel><PanelHeader title="Information pages"><Select aria-label="Page to edit" value={slug} onChange={(e) => setSlug(e.target.value)} className="h-9" wrapClassName="w-48">{c.pages.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}</Select></PanelHeader><div className="p-5"><PageEditor key={slug} page={c.pages.find((p) => p.slug === slug)!} /></div></Panel></div></>;
}
