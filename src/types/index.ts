export type Role = "guest" | "customer" | "broker" | "admin";
export type ListingStatus = "Draft" | "Pending Approval" | "Published" | "Rejected" | "Sold" | "Rented" | "Inactive";
export type Purpose = "Buy" | "Rent";
export type Category = "Residential" | "Commercial";
export type Furnishing = "Unfurnished" | "Semi-furnished" | "Fully furnished";
export type Possession = "Ready to move" | "Under construction";
export type EnquiryStatus = "New" | "In review" | "Broker assigned" | "Meeting set" | "Completed" | "Closed";
export type MeetingStatus = "Scheduled" | "Confirmed" | "Change requested" | "Completed" | "Cancelled";
export type AccountStatus = "Active" | "Suspended";
export type Verification = "Verified" | "Pending" | "Rejected";

export interface Property {
  id: string; title: string; building: string; builderId: string | null; city: string; locality: string; lat: number; lng: number;
  purpose: Purpose; category: Category; type: string; bhk: number; bathrooms: number; area: number;
  price: number; deposit: number; maintenance: number; furnishing: Furnishing; possession: Possession;
  facing: string; floor: number; totalFloors: number; ageYears: number; parking: number;
  verified: boolean; featured: boolean; status: ListingStatus; rejectionReason?: string | null;
  agentId: string; images: string[]; videoName?: string; amenities: string[]; description: string;
  nearby: { name: string; kind: string; km: number }[];
  views: number; enquiries: number; createdAt: string;
}
export interface Review { id: string; name: string; rating: number; text: string; createdAt: string }
export interface Agent {
  id: string; name: string; agencyId: string; photo: string; experience: number; cities: string[];
  specialisations: string[]; languages: string[]; rating: number; verification: Verification; status: AccountStatus;
  planId: string | null; bio: string; responseMins: number; dealsClosed: number; reviews: Review[]; createdAt: string;
}
export interface Agency { id: string; name: string; city: string; founded: number; about: string; status: AccountStatus }
export interface Customer { id: string; name: string; city: string; status: AccountStatus; intent: string; createdAt: string }
export interface Project {
  id: string; name: string; builderId: string; city: string; locality: string; lat: number; lng: number; image: string; images: string[];
  configs: string; priceFrom: number; priceTo: number; possession: string; stage: string; units: number; progress: number;
  agentId: string; units_: { name: string; area: string; price: string }[]; amenities: string[]; active: boolean; about: string;
}
export interface EnquiryUpdate { id: string; by: "customer" | "admin" | "broker" | "system"; /** "staff" notes are never shown to the customer. */ audience: "all" | "staff"; text: string; createdAt: string }
export interface SellDetails { purpose: "Sell" | "Rent out"; type: string; city: string; locality: string; bhk: number; area: number; price: number; images: string[] }
export interface Enquiry {
  id: string; ref: string; kind: "Buy" | "Rent" | "Sell" | "Project" | "Requirement"; propertyId: string | null; customerId: string; name: string;
  /** Seen by admin only. */ mobile: string;
  message: string; city?: string; budget?: string; preferred?: string; sell?: SellDetails; status: EnquiryStatus;
  brokerId: string | null; brokerState: "Waiting" | "Accepted" | null; declinedBy: string[]; updates: EnquiryUpdate[]; createdAt: string;
}
export interface Meeting {
  id: string; enquiryId: string; propertyId: string | null; customerId: string; agentId: string; date: string; time: string;
  mode: "Property visit" | "Office meeting" | "Video call"; place: string; status: MeetingStatus; note: string; createdAt: string;
}
export interface Builder { id: string; name: string; image: string; active: boolean }
export interface Plan { id: string; name: string; price: number; listings: number; featured: number; features: string[]; active: boolean; popular?: boolean }
export interface Transaction { id: string; agentId: string; planId: string; plan: string; amount: number; status: "Paid" | "Failed" | "Refunded"; method: string; createdAt: string }
export interface Report { id: string; propertyId: string; reason: string; details: string; status: "Open" | "Resolved" | "Dismissed"; resolution?: string; createdAt: string }
export interface Notification { id: string; to: string; title: string; body: string; href: string; kind: "meeting" | "listing" | "enquiry" | "account"; read: boolean; createdAt: string }
export interface Locality { id: string; city: string; name: string; lat: number; lng: number; region: Region; active: boolean }
export type Region = "mumbai" | "pune" | "bengaluru" | "delhi";
export interface City { name: string; region: Region; image: string }
export interface PropertyType { id: string; name: string; group: Category; active: boolean }
export interface ContentPage { slug: string; title: string; body: string }
export interface SiteContent { heroTitle: string; heroText: string; announcement: string; pages: ContentPage[] }
export interface Settings { contactShield: boolean; showBuilders: boolean; ownerPublishing: boolean; autoVerifyListings: boolean }
export interface SavedSearch { id: string; userId: string; name: string; query: string; alerts: boolean; createdAt: string }
export interface UserLocation { label: string; city: string; locality: string; lat: number; lng: number; source: "simulated" | "manual" | "device" }
export interface DayStat { v: number; e: number }
export interface Prefs { emailAlerts: boolean; meetingReminders: boolean; marketing: boolean }

export interface DB {
  version: number; properties: Property[]; agents: Agent[]; agencies: Agency[]; customers: Customer[]; projects: Project[];
  enquiries: Enquiry[]; meetings: Meeting[]; builders: Builder[]; plans: Plan[]; transactions: Transaction[]; reports: Report[];
  notifications: Notification[]; localities: Locality[]; cities: City[]; types: PropertyType[]; content: SiteContent; settings: Settings;
  analytics: Record<string, DayStat[]>; saved: Record<string, string[]>; recent: Record<string, string[]>; compare: Record<string, string[]>;
  savedSearches: SavedSearch[]; location: UserLocation; prefs: Record<string, Prefs>;
}
export interface Session { role: Role; userId: string }
export interface LastSession extends Session { name: string; path: string }
