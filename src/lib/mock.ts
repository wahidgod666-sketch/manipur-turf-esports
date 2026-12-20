export type Arena = "turf" | "mlbb" | "bgmi";
export type Town = "All" | "Kumbi" | "Moirang" | "Bishnupur" | "Imphal";
export type TournamentStatus = "open" | "live" | "completed";
export type PaymentStatus = "pending" | "verified" | "rejected";
export type PostType = "need_player" | "need_opponent";

export interface Tournament {
  id: string;
  title: string;
  arena: Arena;
  town: string;
  entry_fee: number;
  max_teams: number;
  prize_pct: number;
  organizer_pct: number;
  platform_pct: number;
  sponsor_name: string | null;
  sponsor_bonus: number;
  room_id: string | null;
  room_pass: string | null;
  upi_id: string | null;
  status: TournamentStatus;
  start_date: string | null;
  created_at: string;
}

export interface Team {
  id: string;
  tournament_id: string;
  name: string;
  town: string;
  captain_name: string;
  captain_phone: string;
  roster: string | null;
  payment_proof_url: string | null;
  payment_status: PaymentStatus;
  bgmi_points: number;
  bgmi_finishes: number;
  created_at: string;
}

export interface Match {
  id: string;
  tournament_id: string;
  round: number;
  match_number: number;
  team_a_id: string | null;
  team_b_id: string | null;
  winner_id: string | null;
  score_a: number;
  score_b: number;
  proof_url: string | null;
  scheduled_at: string | null;
  created_at: string;
}

export interface Turf {
  id: string;
  name: string;
  town: string;
  address: string | null;
  rate_per_hour: number;
  whatsapp_phone: string | null;
  created_at: string;
}

export interface ScrimPost {
  id: string;
  arena: Arena;
  town: string;
  post_type: PostType;
  message: string;
  contact_phone: string;
  created_at: string;
}

export interface Sponsor {
  id: string;
  name: string;
  arena: Arena | "all";
  banner_text: string;
  whatsapp_link: string | null;
  active: boolean;
  created_at: string;
}

/* ------------------------------------------------------------------ */
/* Mock data — app runs immediately before Supabase keys are plugged in */
/* ------------------------------------------------------------------ */

export const MOCK_TOURNAMENTS: Tournament[] = [
  {
    id: "tour-1",
    title: "Kumbi 7-A-Side Cup",
    arena: "turf",
    town: "Kumbi",
    entry_fee: 1000,
    max_teams: 8,
    prize_pct: 75,
    organizer_pct: 15,
    platform_pct: 10,
    sponsor_name: "NorthEast Telecom",
    sponsor_bonus: 5000,
    room_id: null,
    room_pass: null,
    upi_id: "kumbicup@upi",
    status: "open",
    start_date: "2026-12-28T10:00:00Z",
    created_at: "2026-11-10T10:00:00Z",
  },
  {
    id: "tour-2",
    title: "Imphal MLBB Knockout",
    arena: "mlbb",
    town: "Imphal",
    entry_fee: 500,
    max_teams: 16,
    prize_pct: 80,
    organizer_pct: 15,
    platform_pct: 5,
    sponsor_name: "Manipur Esports Hub",
    sponsor_bonus: 3000,
    room_id: "MLBB-IMP-2027",
    room_pass: "imph123",
    upi_id: "imphalmlbb@upi",
    status: "open",
    start_date: "2027-01-10T10:00:00Z",
    created_at: "2026-11-12T10:00:00Z",
  },
  {
    id: "tour-3",
    title: "Bishnupur BGMI Squad Clash",
    arena: "bgmi",
    town: "Bishnupur",
    entry_fee: 800,
    max_teams: 12,
    prize_pct: 75,
    organizer_pct: 20,
    platform_pct: 5,
    sponsor_name: null,
    sponsor_bonus: 0,
    room_id: null,
    room_pass: null,
    upi_id: "bgmibish@upi",
    status: "open",
    start_date: "2027-01-20T10:00:00Z",
    created_at: "2026-11-14T10:00:00Z",
  },
];

export const MOCK_TEAMS: Team[] = [
  {
    id: "tm-1",
    tournament_id: "tour-1",
    name: "Loktak Strikers",
    town: "Kumbi",
    captain_name: "Thoiba Singh",
    captain_phone: "+91 90000 00001",
    roster: null,
    payment_proof_url: null,
    payment_status: "pending",
    bgmi_points: 0,
    bgmi_finishes: 0,
    created_at: "2026-11-15T10:00:00Z",
  },
  {
    id: "tm-2",
    tournament_id: "tour-1",
    name: "Kumbi Warriors",
    town: "Kumbi",
    captain_name: "Sana Devi",
    captain_phone: "+91 90000 00002",
    roster: null,
    payment_proof_url: null,
    payment_status: "verified",
    bgmi_points: 0,
    bgmi_finishes: 0,
    created_at: "2026-11-16T10:00:00Z",
  },
];

export const MOCK_MATCHES: Match[] = [
  {
    id: "m-1",
    tournament_id: "tour-1",
    round: 1,
    match_number: 1,
    team_a_id: "tm-1",
    team_b_id: "tm-2",
    winner_id: null,
    score_a: 0,
    score_b: 0,
    proof_url: null,
    scheduled_at: "2026-12-28T10:00:00Z",
    created_at: "2026-11-20T10:00:00Z",
  },
];

export const MOCK_TURFS: Turf[] = [
  {
    id: "t-1",
    name: "Loktak Turf Ground",
    town: "Kumbi",
    address: "Near Loktak Lake, Kumbi",
    rate_per_hour: 300,
    whatsapp_phone: "+91 90000 00101",
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "t-2",
    name: "Bishnupur Football Arena",
    town: "Bishnupur",
    address: "Main Road, Bishnupur",
    rate_per_hour: 250,
    whatsapp_phone: "+91 90000 00102",
    created_at: "2026-10-02T10:00:00Z",
  },
  {
    id: "t-3",
    name: "Imphal United Pitch",
    town: "Imphal",
    address: "Khoyathong, Imphal",
    rate_per_hour: 400,
    whatsapp_phone: "+91 90000 00103",
    created_at: "2026-10-03T10:00:00Z",
  },
];

export const MOCK_SCRIM_POSTS: ScrimPost[] = [
  {
    id: "s-1",
    arena: "turf",
    town: "Kumbi",
    post_type: "need_player",
    message: "Need 1 defender for our 7-a-side cup squad this Sunday. Serious players only.",
    contact_phone: "+91 90000 00001",
    created_at: "2026-11-20T09:00:00Z",
  },
  {
    id: "s-2",
    arena: "mlbb",
    town: "Imphal",
    post_type: "need_opponent",
    message: "Looking for a scrim team to push Mythic rank this week.",
    contact_phone: "+91 90000 00002",
    created_at: "2026-11-21T10:00:00Z",
  },
];

export const MOCK_TEAM_MEMBERS: Array<{
  id: string;
  team_id: string;
  sport: "mlbb" | "bgmi" | "football";
  ign: string;
  game_id: string | null;
  server: string | null;
  character_id: string | null;
  phone: string | null;
  position: string | null;
  is_substitute: boolean;
  order_index: number;
  created_at: string;
}> = [
  {
    id: "mbr-1",
    team_id: "tm-1",
    sport: "football",
    ign: "Thoiba Singh",
    game_id: null,
    server: null,
    character_id: null,
    phone: "+91 90000 00001",
    position: "Captain / ST",
    is_substitute: false,
    order_index: 1,
    created_at: "2026-11-15T10:30:00Z",
  },
  {
    id: "mbr-2",
    team_id: "tm-1",
    sport: "football",
    ign: "Sanjay Meitei",
    game_id: null,
    server: null,
    character_id: null,
    phone: "+91 90000 00011",
    position: "GK",
    is_substitute: false,
    order_index: 2,
    created_at: "2026-11-15T10:31:00Z",
  },
  {
    id: "mbr-3",
    team_id: "tm-1",
    sport: "football",
    ign: "James Mangang",
    game_id: null,
    server: null,
    character_id: null,
    phone: "+91 90000 00012",
    position: "DF",
    is_substitute: false,
    order_index: 3,
    created_at: "2026-11-15T10:32:00Z",
  },
  {
    id: "mbr-4",
    team_id: "tm-1",
    sport: "football",
    ign: "Bikash Singh",
    game_id: null,
    server: null,
    character_id: null,
    phone: "+91 90000 00013",
    position: "MF",
    is_substitute: false,
    order_index: 4,
    created_at: "2026-11-15T10:33:00Z",
  },
  {
    id: "mbr-5",
    team_id: "tm-1",
    sport: "football",
    ign: "Ronaldo Devi",
    game_id: null,
    server: null,
    character_id: null,
    phone: "+91 90000 00014",
    position: "Sub",
    is_substitute: true,
    order_index: 5,
    created_at: "2026-11-15T10:34:00Z",
  },
];

export const MOCK_SPONSORS: Sponsor[] = [
  {
    id: "sp-1",
    name: "NorthEast Telecom",
    arena: "all",
    banner_text: "Title Sponsor — NorthEast Telecom",
    whatsapp_link: "https://wa.me/919000000100",
    active: true,
    created_at: "2026-10-01T10:00:00Z",
  },
  {
    id: "sp-2",
    name: "Manipur Esports Hub",
    arena: "mlbb",
    banner_text: "MLBB Arena Partner",
    whatsapp_link: null,
    active: true,
    created_at: "2026-10-05T10:00:00Z",
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

export const ARENA_LABEL: Record<Arena, string> = {
  turf: "Turf & Football",
  mlbb: "MLBB",
  bgmi: "BGMI",
};

export const ARENA_COLOR: Record<Arena, string> = {
  turf: "#10b981", // emerald
  mlbb: "#f59e0b", // amber
  bgmi: "#f43f5e", // rose
};

export const ARENA_ICON: Record<Arena, string> = {
  turf: "Football",
  mlbb: "Gamepad2",
  bgmi: "Target",
};

export const TOWNS: Town[] = ["All", "Kumbi", "Moirang", "Bishnupur", "Imphal"];

export function formatINR(amount: number | string): string {
  const n = Number(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function feeSplit(
  entryFee: number,
  maxTeams: number,
  pcts: { pp: number; org: number; plat: number },
  sponsorBonus: number = 0
) {
  const gross = entryFee * maxTeams + sponsorBonus;
  return {
    prizePool: Math.round((gross * pcts.pp) / 100),
    organizer: Math.round((gross * pcts.org) / 100),
    platform: Math.round((gross * pcts.plat) / 100),
    gross,
  };
}

export function arenaColor(arena: Arena): string {
  return ARENA_COLOR[arena];
}

export function arenaLabel(arena: Arena): string {
  return ARENA_LABEL[arena];
}

export function arenaIcon(arena: Arena): string {
  return ARENA_ICON[arena];
}
