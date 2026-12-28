import { Photo } from "@/components/shared/photo";
export function AuthFrame({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return <div className="wrap-page grid gap-10 pt-6 lg:grid-cols-2 lg:pt-10"><div className="mx-auto w-full max-w-md py-4"><h1 className="text-3xl font-extrabold">{title}</h1><p className="mt-2 text-muted-foreground">{body}</p><div className="mt-7">{children}</div></div><Photo src="living-01.webp" alt="Calm living room with a curved sofa" className="hidden min-h-[600px] rounded-2xl lg:block" sizes="600px" /></div>;
}
