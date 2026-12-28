import { findContactDetails } from "@/lib/contact-shield";
import { dayLabel, plural, time12 } from "@/lib/format";
import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import { notify } from "./notifications";
import { agentOf, enquirySubject } from "./selectors";
import type { DB, Enquiry, EnquiryUpdate, Meeting } from "@/types";

/**
 * The enquiry desk. A viewer sends one form, the admin picks a broker, the broker accepts,
 * and the admin sets the meeting. Viewers and brokers never contact each other directly.
 */
export const STAGES = ["New", "In review", "Broker assigned", "Meeting set", "Completed"] as const;
export const SLOTS = ["10:00", "11:00", "12:30", "15:00", "16:30", "17:00", "18:00"];
export const when = (m: { date: string; time: string }) => `${dayLabel(m.date)}, ${time12(m.time)}`;
const now = () => new Date().toISOString();
const find = (d: DB, id: string) => d.enquiries.find((e) => e.id === id)!;
const log = (e: Enquiry, by: EnquiryUpdate["by"], audience: EnquiryUpdate["audience"], text: string) => e.updates.push({ id: uid("u"), by, audience, text, createdAt: now() });

export function checkText(text: string): string | null {
  if (!store.db.settings.contactShield) return null;
  const found = findContactDetails(text);
  return found ? `This looks like it contains ${found}. Leave contact details out. Our admin team shares them when needed.` : null;
}
export const cleanMobile = (s: string) => s.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
export const isOpen = (e: Enquiry) => e.status !== "Completed" && e.status !== "Closed";
export const openEnquiry = (db: DB, propertyId: string, userId: string) => db.enquiries.find((e) => e.propertyId === propertyId && e.customerId === userId && isOpen(e));
export const meetingFor = (db: DB, enquiryId: string) => db.meetings.find((m) => m.enquiryId === enquiryId && m.status !== "Cancelled");
/** What the admin has to do next, if anything. */
export function nextStep(db: DB, e: Enquiry): string {
  if (!isOpen(e)) return "";
  if (!e.brokerId) return e.declinedBy.length ? "Broker declined, choose another" : "Choose a broker";
  if (e.brokerState === "Waiting") return "";
  const m = meetingFor(db, e.id);
  return !m ? "Set the meeting" : m.status === "Change requested" ? "New time needed" : "";
}

export type NewEnquiry = Pick<Enquiry, "kind" | "propertyId" | "name" | "mobile" | "message"> & Partial<Pick<Enquiry, "city" | "budget" | "preferred" | "sell">>;

/** Ranks brokers for one enquiry and says why, so the admin can decide quickly. */
export function suggestBrokers(db: DB, e: Enquiry) {
  const s = enquirySubject(db, e), p = db.properties.find((x) => x.id === e.propertyId), city = p?.city ?? e.sell?.city ?? db.projects.find((x) => x.id === e.propertyId)?.city ?? e.city, type = p?.type ?? e.sell?.type ?? "";
  return db.agents.filter((a) => a.status === "Active" && a.verification === "Verified").map((a) => {
    const load = db.enquiries.filter((x) => x.brokerId === a.id && isOpen(x)).length, why: string[] = []; let score = a.rating - load * 0.8;
    if (s.agentId === a.id) { score += 12; why.push("Listed this property"); }
    if (city && a.cities.includes(city)) { score += 8; why.push(`Works in ${city}`); }
    if (type && a.specialisations.some((x) => x.toLowerCase().includes(type.toLowerCase().slice(0, 5)))) { score += 3; why.push(`Knows ${type.toLowerCase()}s`); }
    why.push(load ? plural(load, "open client") : "Free right now");
    return { agent: a, score: e.declinedBy.includes(a.id) ? -99 : score, why, declined: e.declinedBy.includes(a.id) };
  }).sort((a, b) => b.score - a.score);
}

export const enquiryService = {
  submit(input: NewEnquiry): { ok: true; id: string } | { ok: false; field: "name" | "mobile" | "message"; message: string } {
    const mobile = cleanMobile(input.mobile);
    if (input.name.trim().length < 2) return { ok: false, field: "name", message: "Enter your name." };
    if (!/^[5-9]\d{9}$/.test(mobile)) return { ok: false, field: "mobile", message: "Enter a 10-digit mobile number." };
    const bad = checkText(input.message); if (bad) return { ok: false, field: "message", message: "Keep your number in the mobile field above, not in the message." };
    const id = uid("e"), { userId } = store.session;
    store.update((d) => {
      const last = Math.max(4000, ...d.enquiries.map((e) => Number(e.ref.slice(3)) || 0));
      const e: Enquiry = { ...input, id, ref: `BD-${last + 7}`, customerId: userId, name: input.name.trim(), mobile, message: input.message.trim(), status: "New", brokerId: null, brokerState: null, declinedBy: [], updates: [], createdAt: now() };
      log(e, "system", "all", "Enquiry received."); d.enquiries.unshift(e);
      const p = d.properties.find((x) => x.id === input.propertyId); if (p) { p.enquiries++; const a = d.analytics[p.agentId]; if (a?.length) a[a.length - 1].e++; }
      notify(d, "admin", "enquiry", "New enquiry", `${e.name}: ${enquirySubject(d, e).title}`, `/admin/enquiries?id=${id}`);
      notify(d, userId, "enquiry", `Enquiry ${e.ref} received`, "Our team will review it and update you here.", `/track?ref=${e.ref}`);
    });
    return { ok: true, id };
  },
  /** Opening a new enquiry in the admin panel marks it as being looked at. */
  markReview: (id: string) => { if (store.db.enquiries.find((e) => e.id === id)?.status === "New") store.update((d) => { const e = find(d, id); e.status = "In review"; log(e, "admin", "all", "Our team is reviewing your requirement."); }); },
  assign(id: string, brokerId: string, note: string): string | null {
    const bad = checkText(note); if (bad) return bad;
    store.update((d) => {
      const e = find(d, id), b = agentOf(d, brokerId)!, first = e.status === "New" || e.status === "In review";
      e.brokerId = brokerId; e.brokerState = "Waiting"; if (first) e.status = "Broker assigned";
      log(e, "admin", "staff", `Shared with ${b.name}.${note ? ` ${note}` : ""}`);
      if (first) { log(e, "system", "all", "A broker has been matched to your enquiry."); notify(d, e.customerId, "enquiry", "Your enquiry moved ahead", "A broker has been matched. We'll set the meeting next.", `/track?ref=${e.ref}`); }
      notify(d, brokerId, "enquiry", "New client from admin", `${e.name}: ${enquirySubject(d, e).title}`, `/broker/clients?id=${id}`);
    });
    return null;
  },
  respond(id: string, accept: boolean, reason = "") {
    store.update((d) => {
      const e = find(d, id), b = agentOf(d, e.brokerId)!;
      if (accept) { e.brokerState = "Accepted"; log(e, "broker", "staff", `${b.name} accepted the client.`); }
      else { e.declinedBy.push(b.id); e.brokerId = null; e.brokerState = null; e.status = "In review"; log(e, "broker", "staff", `${b.name} declined. ${reason}`.trim()); }
      notify(d, "admin", "enquiry", accept ? "Broker accepted a client" : "Broker declined a client", `${b.name}, ${e.ref}. ${accept ? "You can set the meeting now." : "Choose another broker."}`, `/admin/enquiries?id=${id}`);
    });
  },
  schedule(id: string, m: Pick<Meeting, "date" | "time" | "mode" | "place" | "note">) {
    store.update((d) => {
      const e = find(d, id), cur = d.meetings.find((x) => x.enquiryId === id && x.status !== "Cancelled" && x.status !== "Completed");
      if (cur) Object.assign(cur, m, { status: "Scheduled", agentId: e.brokerId! });
      else d.meetings.unshift({ ...m, id: uid("s"), enquiryId: id, propertyId: e.propertyId, customerId: e.customerId, agentId: e.brokerId!, status: "Scheduled", createdAt: now() });
      e.status = "Meeting set"; log(e, "admin", "all", `${cur ? "Meeting moved to" : "Meeting set for"} ${when(m)}. ${m.mode}: ${m.place}.`);
      notify(d, e.customerId, "meeting", cur ? "Your meeting moved" : "Your meeting is set", `${when(m)}. Please confirm it.`, `/track?ref=${e.ref}`);
      notify(d, e.brokerId!, "meeting", cur ? "Meeting moved" : "Meeting set by admin", `${e.name}, ${when(m)}.`, "/broker/meetings");
    });
  },
  /** Customer or broker answers the proposed time. */
  answer(meetingId: string, by: "customer" | "broker", ok: boolean, text = ""): string | null {
    const bad = text && checkText(text); if (bad) return bad;
    store.update((d) => {
      const m = d.meetings.find((x) => x.id === meetingId)!, e = find(d, m.enquiryId), who = by === "customer" ? e.name : agentOf(d, m.agentId)!.name;
      if (ok) { if (by === "customer") m.status = "Confirmed"; log(e, by, by === "customer" ? "all" : "staff", `${who} confirmed the meeting.`); }
      else { m.status = "Change requested"; log(e, by, by === "customer" ? "all" : "staff", `${who} asked for another time. ${text}`.trim()); }
      notify(d, "admin", "meeting", ok ? "Meeting confirmed" : "New time needed", `${who}, ${e.ref}. ${text}`.trim(), `/admin/enquiries?id=${e.id}`);
      if (ok && by === "customer") notify(d, m.agentId, "meeting", "Client confirmed", `${e.name}, ${when(m)}.`, "/broker/meetings");
    });
    return null;
  },
  complete: (meetingId: string, by: "admin" | "broker", outcome: string) => store.update((d) => {
    const m = d.meetings.find((x) => x.id === meetingId)!, e = find(d, m.enquiryId); m.status = "Completed"; e.status = "Completed";
    log(e, "system", "all", "Meeting completed. Tell us if you want to go ahead."); if (outcome) log(e, by, "staff", `Outcome: ${outcome}`);
    notify(d, e.customerId, "meeting", "Meeting completed", "Tell us if you want to go ahead.", `/track?ref=${e.ref}`);
    if (by === "broker") notify(d, "admin", "meeting", "Meeting completed", `${e.ref}. ${outcome}`.trim(), `/admin/enquiries?id=${e.id}`);
  }),
  cancelMeeting: (meetingId: string) => store.update((d) => {
    const m = d.meetings.find((x) => x.id === meetingId)!, e = find(d, m.enquiryId); m.status = "Cancelled"; if (e.status === "Meeting set") e.status = "Broker assigned";
    log(e, "admin", "all", "The meeting was cancelled. We will share a new time."); notify(d, m.customerId, "meeting", "Meeting cancelled", "We will share a new time.", `/track?ref=${e.ref}`); notify(d, m.agentId, "meeting", "Meeting cancelled", `${e.name}, ${when(m)}.`, "/broker/meetings");
  }),
  addUpdate(id: string, by: "admin" | "broker" | "customer", text: string, audience: "all" | "staff"): string | null {
    const bad = checkText(text); if (bad) return bad;
    store.update((d) => {
      const e = find(d, id); log(e, by, audience, text);
      if (by !== "admin") notify(d, "admin", "enquiry", `Note on ${e.ref}`, text, `/admin/enquiries?id=${id}`);
      else if (audience === "all") notify(d, e.customerId, "enquiry", `Update on ${e.ref}`, text, `/track?ref=${e.ref}`);
      else if (e.brokerId) notify(d, e.brokerId, "enquiry", `Admin note on ${e.ref}`, text, `/broker/clients?id=${id}`);
    });
    return null;
  },
  close: (id: string, reason: string) => store.update((d) => { const e = find(d, id); e.status = "Closed"; log(e, "admin", "all", `Closed. ${reason}`.trim()); d.meetings.forEach((m) => { if (m.enquiryId === id && m.status !== "Completed") m.status = "Cancelled"; }); notify(d, e.customerId, "enquiry", `Enquiry ${e.ref} closed`, reason, `/track?ref=${e.ref}`); }),
  report: (propertyId: string, reason: string, details: string) => store.update((d) => { d.reports.unshift({ id: uid("rp"), propertyId, reason, details, status: "Open", createdAt: now() }); notify(d, "admin", "listing", "Listing reported", reason, "/admin/reports"); }),
};
