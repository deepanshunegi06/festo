import event1 from "@/assets/event-1.jpg";
import event2 from "@/assets/event-2.jpg";
import event3 from "@/assets/event-3.jpg";
import event4 from "@/assets/event-4.jpg";
import event5 from "@/assets/event-5.jpg";
import event6 from "@/assets/event-6.jpg";

export type Category =
  | "Music" | "Fest" | "Hackathon" | "Conference"
  | "Comedy" | "Workshop" | "Sports" | "Party";

export type EventStatus = "draft" | "published" | "sold_out" | "cancelled" | "ended";
export type OrgStatus = "pending" | "approved" | "rejected";

export type TicketTier = {
  id: string;
  name: string;
  price: number;
  perks: string[];
  remaining: number;
  total: number;
};

export type Event = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  date: string;
  endDate?: string;
  city: string;
  venue: string;
  college?: string;
  category: Category;
  organizerId: string;
  priceFrom: number;
  attendees: number;
  rating: number;
  tags: string[];
  tiers: TicketTier[];
  inviteOnly?: boolean;
  collegeOnly?: boolean;
  approvalRequired?: boolean;
  trending?: boolean;
  status: EventStatus;
};

export type Organizer = {
  id: string;
  slug: string;
  name: string;
  bio: string;
  avatar: string;
  followers: number;
  events: number;
  verified: boolean;
  status: OrgStatus;
  email: string;
  appliedAt: string;
};

export const cities = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Jaipur"];

export const categories: { name: Category; emoji: string }[] = [
  { name: "Music", emoji: "🎵" },
  { name: "Fest", emoji: "🎪" },
  { name: "Hackathon", emoji: "💻" },
  { name: "Conference", emoji: "🎤" },
  { name: "Comedy", emoji: "🎭" },
  { name: "Workshop", emoji: "🛠️" },
  { name: "Sports", emoji: "⚽" },
  { name: "Party", emoji: "🪩" },
];

export const organizers: Organizer[] = [
  { id: "o1", slug: "iit-bombay", name: "IIT Bombay", bio: "Home of Mood Indigo & Techfest. Asia's largest student festivals.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=iitb", followers: 184320, events: 8, verified: true, status: "approved", email: "fests@iitb.ac.in", appliedAt: "2025-08-12" },
  { id: "o2", slug: "bits-pilani", name: "BITS Pilani", bio: "The cultural soul of BITS Pilani — Oasis & APOGEE.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=bits", followers: 121400, events: 5, verified: true, status: "approved", email: "oasis@bits.ac.in", appliedAt: "2025-09-01" },
  { id: "o3", slug: "neon-collective", name: "Neon Collective", bio: "Underground electronic nights across India.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=neon", followers: 38210, events: 12, verified: true, status: "approved", email: "hello@neon.in", appliedAt: "2025-07-20" },
  { id: "o4", slug: "devfolio", name: "Devfolio", bio: "India's largest hackathon community.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=devfolio", followers: 92010, events: 6, verified: true, status: "approved", email: "team@devfolio.co", appliedAt: "2025-06-10" },
  { id: "o5", slug: "iiit-hyderabad", name: "IIIT Hyderabad", bio: "Felicity & R&D fest hosts.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=iiith", followers: 21000, events: 0, verified: false, status: "pending", email: "felicity@iiit.ac.in", appliedAt: "2026-04-22" },
  { id: "o6", slug: "campus-rhythm", name: "Campus Rhythm", bio: "Rooftop college music nights.", avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=cr", followers: 4200, events: 0, verified: false, status: "rejected", email: "ops@campusrhythm.in", appliedAt: "2026-03-09" },
];

const mkTiers = (base: number): TicketTier[] => [
  { id: "t1", name: "Early Bird", price: base, perks: ["Entry", "Welcome drink"], remaining: 32, total: 200 },
  { id: "t2", name: "Standard", price: Math.round(base * 1.6), perks: ["Entry", "Merch discount"], remaining: 184, total: 500 },
  { id: "t3", name: "VIP Lounge", price: Math.round(base * 3.2), perks: ["Premium seating", "Open bar", "Backstage tour"], remaining: 12, total: 50 },
];

export const events: Event[] = [
  { id: "e1", slug: "mood-indigo-2026", title: "Mood Indigo 2026", tagline: "Asia's largest college cultural fest returns.", description: "Four nights of headliners, art, comedy, and chaos. Featuring international DJs, indie bands, and 200+ events across IIT Bombay's iconic campus.", image: event1, date: "2026-12-22T19:00:00+05:30", endDate: "2026-12-25T23:59:00+05:30", city: "Mumbai", venue: "IIT Bombay, Powai", college: "IIT Bombay", category: "Fest", organizerId: "o1", priceFrom: 499, attendees: 38420, rating: 4.9, tags: ["Headliners", "Outdoor", "Multi-day"], tiers: mkTiers(499), trending: true, status: "published" },
  { id: "e2", slug: "techfest-2026", title: "Techfest 2026", tagline: "Asia's largest science & tech fest.", description: "Robotics, AI, lectures by Nobel laureates, and cinematic shows.", image: event4, date: "2026-12-28T10:00:00+05:30", city: "Mumbai", venue: "IIT Bombay, Powai", college: "IIT Bombay", category: "Conference", organizerId: "o1", priceFrom: 0, attendees: 22000, rating: 4.8, tags: ["Free", "Tech", "Talks"], tiers: [{ id: "t1", name: "General", price: 0, perks: ["Entry to all halls"], remaining: 540, total: 2000 }], status: "published" },
  { id: "e3", slug: "neon-nights-vol-7", title: "Neon Nights Vol. 7", tagline: "An electronic odyssey under one roof.", description: "Six hours of techno and house from a curated lineup. 21+ only.", image: event2, date: "2026-06-14T21:00:00+05:30", city: "Bengaluru", venue: "Phoenix Arena", category: "Music", organizerId: "o3", priceFrom: 899, attendees: 1240, rating: 4.7, tags: ["21+", "Indoor", "Late night"], tiers: mkTiers(899), trending: true, status: "published" },
  { id: "e4", slug: "hackindia-2026", title: "HackIndia 2026", tagline: "Build the future. 36 hours. ₹20L prize pool.", description: "India's flagship student hackathon.", image: event2, date: "2026-09-05T09:00:00+05:30", endDate: "2026-09-06T21:00:00+05:30", city: "Hyderabad", venue: "T-Hub", college: "IIIT Hyderabad", category: "Hackathon", organizerId: "o4", priceFrom: 0, attendees: 2100, rating: 4.8, tags: ["Free", "Overnight", "Cash prizes"], tiers: [{ id: "t1", name: "Participant", price: 0, perks: ["Meals", "Swag"], remaining: 84, total: 500 }], approvalRequired: true, status: "published" },
  { id: "e5", slug: "indie-unplugged", title: "Indie Unplugged", tagline: "Six artists. One intimate evening.", description: "Acoustic showcase. Limited 200 seats.", image: event3, date: "2026-05-02T19:30:00+05:30", city: "Pune", venue: "The Quarter", category: "Music", organizerId: "o3", priceFrom: 599, attendees: 198, rating: 4.9, tags: ["Intimate", "Acoustic"], tiers: mkTiers(599), status: "published" },
  { id: "e6", slug: "oasis-2026", title: "Oasis 2026", tagline: "BITS Pilani's iconic cultural fest.", description: "Five days of music, dance, and inter-college glory.", image: event4, date: "2026-10-19T18:00:00+05:30", endDate: "2026-10-23T23:00:00+05:30", city: "Pilani", venue: "BITS Pilani Campus", college: "BITS Pilani", category: "Fest", organizerId: "o2", priceFrom: 999, attendees: 14200, rating: 4.7, tags: ["Multi-day", "Headliners"], tiers: mkTiers(999), status: "published" },
  { id: "e7", slug: "rang-holi-festival", title: "Rang — Holi Festival", tagline: "The biggest college Holi rave.", description: "Rain dance, organic colours, three stages.", image: event5, date: "2026-03-14T11:00:00+05:30", city: "Delhi", venue: "JLN Stadium Grounds", college: "Delhi University", category: "Fest", organizerId: "o2", priceFrom: 799, attendees: 12800, rating: 4.8, tags: ["Outdoor", "Day", "Holi"], tiers: mkTiers(799), trending: true, status: "sold_out" },
  { id: "e8", slug: "punchline-comedy-night", title: "Punchline: Comedy Night", tagline: "Eight comedians. One night.", description: "Hosted by Aakash Mehta.", image: event6, date: "2026-04-26T20:00:00+05:30", city: "Mumbai", venue: "The Habitat, Khar", category: "Comedy", organizerId: "o3", priceFrom: 499, attendees: 320, rating: 4.7, tags: ["Stand-up", "21+"], tiers: mkTiers(499), status: "published" },
  { id: "e9", slug: "private-launch-party", title: "Private Launch — Strictly Invite", tagline: "An invite-only debut.", description: "Apply for an invitation.", image: event2, date: "2026-07-10T20:00:00+05:30", city: "Mumbai", venue: "Undisclosed", category: "Party", organizerId: "o3", priceFrom: 0, attendees: 220, rating: 5.0, tags: ["Invite only"], tiers: [{ id: "t1", name: "Invitation", price: 0, perks: ["Entry by approval"], remaining: 12, total: 250 }], inviteOnly: true, status: "published" },
  { id: "e10", slug: "ml-summer-school", title: "ML Summer School", tagline: "Workshop draft — not published.", description: "Internal draft.", image: event3, date: "2026-07-01T10:00:00+05:30", city: "Bengaluru", venue: "TBA", category: "Workshop", organizerId: "o4", priceFrom: 1999, attendees: 0, rating: 0, tags: ["Workshop"], tiers: mkTiers(1999), status: "draft" },
  { id: "e11", slug: "monsoon-cancelled", title: "Monsoon Open Air", tagline: "Cancelled due to weather.", description: "Refunds processed automatically.", image: event5, date: "2026-07-21T18:00:00+05:30", city: "Mumbai", venue: "Bandra Fort", category: "Music", organizerId: "o3", priceFrom: 599, attendees: 480, rating: 0, tags: ["Open air"], tiers: mkTiers(599), status: "cancelled" },
];

export const getEvent = (slug: string) => events.find(e => e.slug === slug);
export const getOrganizer = (id: string) => organizers.find(o => o.id === id);
export const getOrganizerBySlug = (slug: string) => organizers.find(o => o.slug === slug);
export const eventsByOrganizer = (id: string) => events.filter(e => e.organizerId === id);

// Per-organizer scoped sales/attendees
export type Attendee = { id: string; name: string; email: string; eventId: string; tier: string; checkedIn: boolean; bookedAt: string };
export const attendeesByOrganizer = (orgId: string): Attendee[] => {
  const orgEvents = eventsByOrganizer(orgId).filter(e => e.status !== "draft");
  const names = ["Aarav S.", "Diya M.", "Kabir R.", "Mira P.", "Vihaan T.", "Anika G.", "Ishaan K.", "Saanvi B.", "Reyansh D.", "Aadhya N."];
  return orgEvents.flatMap((e, ei) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: `a-${e.id}-${i}`,
      name: names[(ei * 3 + i) % names.length],
      email: `${names[(ei * 3 + i) % names.length].split(" ")[0].toLowerCase()}@example.com`,
      eventId: e.id,
      tier: e.tiers[i % e.tiers.length].name,
      checkedIn: i % 3 === 0,
      bookedAt: new Date(Date.now() - i * 86400000).toISOString(),
    }))
  );
};

export const salesTrendForOrganizer = (orgId: string) => {
  const seed = orgId.charCodeAt(orgId.length - 1);
  return Array.from({ length: 14 }, (_, i) => ({
    d: `D${i + 1}`,
    sales: Math.max(20, Math.round(80 + Math.sin(i / 2 + seed) * 60 + i * 12 + (seed * 5))),
  }));
};

export const revenueForOrganizer = (orgId: string) => {
  const list = eventsByOrganizer(orgId);
  return list.reduce((sum, e) => sum + e.priceFrom * Math.max(50, e.attendees / 10), 0);
};

export const myTickets = [
  { id: "tk_001", eventSlug: "neon-nights-vol-7", tier: "VIP Lounge", qty: 2, code: "NX7-VIP-8842", status: "active" as const },
  { id: "tk_002", eventSlug: "rang-holi-festival", tier: "Standard", qty: 1, code: "HOL-STD-1097", status: "active" as const },
  { id: "tk_003", eventSlug: "indie-unplugged", tier: "Early Bird", qty: 1, code: "IND-EB-2310", status: "past" as const },
];

export const savedEvents = ["mood-indigo-2026", "oasis-2026", "indie-unplugged"];

// Current "logged-in" user — used by frontend to scope organizer workspace
export const currentUser = {
  id: "u1",
  name: "Arjun Verma",
  email: "arjun@iitb.ac.in",
  avatar: "https://api.dicebear.com/9.x/initials/svg?seed=Arjun%20Verma",
  organizerId: "o1", // owns IIT Bombay workspace
  isAdmin: true,
};

export const formatINR = (n: number) =>
  n === 0 ? "Free" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export const formatDateShort = (iso: string) => {
  const d = new Date(iso);
  return { day: d.getDate().toString().padStart(2, "0"), mon: d.toLocaleString("en-IN", { month: "short" }).toUpperCase() };
};
