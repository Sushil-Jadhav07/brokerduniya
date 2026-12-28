import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { DB, Notification } from "@/types";

export function notify(db: DB, to: string, kind: Notification["kind"], title: string, body: string, href: string) {
  db.notifications.unshift({ id: uid("n"), to, kind, title, body, href, read: false, createdAt: new Date().toISOString() });
}
export const notificationService = {
  read: (id: string) => store.update((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }),
  readAll: (to: string) => store.update((d) => d.notifications.forEach((n) => { if (n.to === to) n.read = true; })),
  clear: (to: string) => store.update((d) => { d.notifications = d.notifications.filter((n) => n.to !== to); }),
};
