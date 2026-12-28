const trim = (n: number, digits = 2) => n.toFixed(digits).replace(/\.?0+$/, "");

/** ₹1.85 Cr, ₹78 L, ₹45,000 */
export function inr(n: number) {
  if (n >= 1e7) return `₹${trim(n / 1e7)} Cr`;
  if (n >= 1e5) return `₹${trim(n / 1e5)} L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}
export const inrFull = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const priceLabel = (p: { price: number; purpose: string }) => (p.purpose === "Rent" ? `${inr(p.price)}/month` : inr(p.price));
export const num = (n: number) => n.toLocaleString("en-IN");
export const sqft = (n: number) => `${num(n)} sq ft`;
export const plural = (n: number, one: string, many = /[^aeiou]y$/.test(one) ? `${one.slice(0, -1)}ies` : `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

export function ago(iso: string) {
  const m = Math.max(0, (Date.now() - +new Date(iso)) / 60_000);
  if (m < 1) return "Just now";
  if (m < 60) return `${Math.floor(m)} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} hr ago`;
  const d = Math.floor(m / 1440);
  if (d === 1) return "Yesterday";
  if (d < 30) return `${d} days ago`;
  return date(iso);
}
/** For use mid-sentence: "listed yesterday", "listed 20 Nov 2026". */
export const agoInline = (iso: string) => ago(iso).replace(/^(J|Y)/, (c) => c.toLowerCase());
export const date = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00` : iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const dayLabel = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00` : iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
export const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
export const time12 = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
export const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
