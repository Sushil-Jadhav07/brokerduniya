import { ArrowDownUp, ChevronLeft, ChevronRight, MoreHorizontal, Search, SearchX, type LucideIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, type ConfirmOptions } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/menu";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState } from "./bits";

export interface Column<T> { key: string; header: string; cell: (row: T) => React.ReactNode; sort?: (row: T) => string | number; className?: string; /** Hidden on mobile cards */ desktopOnly?: boolean }
export interface RowAction { label: string; icon?: LucideIcon; onSelect: () => void; danger?: boolean; confirm?: Omit<ConfirmOptions, "onConfirm" | "destructive"> }
export interface TableFilter<T> { key: string; label: string; options: string[]; value: (row: T) => string; initial?: string }

/** The one table used across broker, customer and admin areas. Rows become cards on phones, so nothing scrolls sideways. */
export function DataTable<T extends { id: string }>({ rows, columns, filters = [], search, searchLabel = "Search", actions, noun = "result", empty, pageSize = 8, toolbar }: {
  rows: T[]; columns: Column<T>[]; filters?: TableFilter<T>[]; search?: (row: T) => string; searchLabel?: string; actions?: (row: T) => RowAction[];
  noun?: string; empty?: { title: string; body: string; action?: React.ReactNode }; pageSize?: number; toolbar?: React.ReactNode;
}) {
  const [q, setQ] = React.useState("");
  const [f, setF] = React.useState<Record<string, string>>(() => Object.fromEntries(filters.map((x) => [x.key, x.initial ?? ""])));
  const [sort, setSort] = React.useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = React.useState(0);
  const [confirm, setConfirm] = React.useState<ConfirmOptions | null>(null);

  let list = rows.filter((r) => (!q || search?.(r).toLowerCase().includes(q.toLowerCase())) && filters.every((x) => !f[x.key] || x.value(r) === f[x.key]));
  const sorter = sort && columns.find((c) => c.key === sort.key)?.sort;
  if (sorter) list = [...list].sort((a, b) => { const x = sorter(a), y = sorter(b); return (x < y ? -1 : x > y ? 1 : 0) * sort.dir; });
  const pages = Math.max(1, Math.ceil(list.length / pageSize)), cur = Math.min(page, pages - 1), shown = list.slice(cur * pageSize, (cur + 1) * pageSize);
  const nouns = plural(2, noun).slice(2);
  const reset = () => { setQ(""); setF({}); setPage(0); };

  const menu = (r: T) => {
    const items = actions?.(r) ?? [];
    if (!items.length) return null;
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Row actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
        <DropdownMenuContent>
          {items.map((a) => <DropdownMenuItem key={a.label} danger={a.danger} onSelect={() => (a.confirm ? setConfirm({ ...a.confirm, destructive: a.danger, onConfirm: a.onSelect }) : a.onSelect())}>{a.icon && <a.icon />}{a.label}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <div className="rounded-2xl border bg-card shadow-card">
      {(search || filters.length > 0 || toolbar) && (
        <div className="flex flex-wrap items-center gap-2 border-b p-3">
          {search && <div className="relative min-w-0 flex-1 basis-56"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={searchLabel} aria-label={searchLabel} className="h-9 pl-9" /></div>}
          {filters.map((x) => (
            <Select key={x.key} aria-label={x.label} value={f[x.key] ?? ""} onChange={(e) => { setF({ ...f, [x.key]: e.target.value }); setPage(0); }} className="h-9" wrapClassName="w-[calc(50%-4px)] sm:w-44">
              <option value="">{x.label}: all</option>{x.options.map((o) => <option key={o}>{o}</option>)}
            </Select>
          ))}
          {toolbar}
        </div>
      )}
      {shown.length === 0 ? (
        rows.length === 0
          ? <EmptyState className="border-0" icon={SearchX} title={empty?.title ?? `No ${nouns} yet`} body={empty?.body ?? "New items will appear here."} action={empty?.action} />
          : <EmptyState className="border-0" icon={SearchX} title={`No ${nouns} match`} body="Try a different search or clear the filters." action={<Button variant="outline" onClick={reset}>Clear filters</Button>} />
      ) : (
        <>
          <table className="hidden w-full table-auto text-left text-sm md:table">
            <thead><tr className="border-b bg-[#f9f8fb] text-[13px] text-muted-foreground">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-3 py-2.5 font-semibold first:pl-4", c.className)} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                  {c.sort ? <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setSort(sort?.key === c.key && sort.dir === 1 ? { key: c.key, dir: -1 } : { key: c.key, dir: 1 })}>{c.header}<ArrowDownUp className={cn("size-3 opacity-40", sort?.key === c.key && "opacity-100")} /></button> : c.header}
                </th>
              ))}
              {actions && <th className="w-12"><span className="sr-only">Actions</span></th>}
            </tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-[#f9f8fb]">
                  {columns.map((c) => <td key={c.key} className={cn("px-3 py-2.5 align-middle first:pl-4", c.className)}>{c.cell(r)}</td>)}
                  {actions && <td className="pr-3 text-right">{menu(r)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y md:hidden">
            {shown.map((r) => (
              <li key={r.id} className="p-4">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0 flex-1">{columns[0].cell(r)}</div>{menu(r)}</div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                  {columns.slice(1).filter((c) => !c.desktopOnly).map((c) => <div key={c.key} className="min-w-0"><dt className="text-xs text-muted-foreground">{c.header}</dt><dd className="mt-0.5 break-words">{c.cell(r)}</dd></div>)}
                </dl>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-[13px] text-muted-foreground">
            <span>{plural(list.length, noun)}</span>
            {pages > 1 && <span className="flex items-center gap-2">Page {cur + 1} of {pages}
              <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={cur === 0} onClick={() => setPage(cur - 1)}><ChevronLeft /></Button>
              <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}><ChevronRight /></Button></span>}
          </div>
        </>
      )}
      <ConfirmDialog options={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
