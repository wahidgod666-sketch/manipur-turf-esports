"use server";

import { createServerClient, createBrowserClient } from "@/lib/supabase";
import {
  MOCK_TOURNAMENTS,
  MOCK_TEAMS,
  MOCK_MATCHES,
  MOCK_TURFS,
  MOCK_SCRIM_POSTS,
  MOCK_SPONSORS,
  Tournament,
  Team,
  Match,
  Turf,
  ScrimPost,
  Sponsor,
} from "@/lib/mock";

type DbTournament = any;
type DbTeam = any;
type DbMatch = any;
type DbTurf = any;
type DbScrimPost = any;
type DbSponsor = any;

/* ------------------------------------------------------------------ */
/* Result type                                                        */
/* ------------------------------------------------------------------ */

export type ActionResult<T = null> = {
  ok: boolean;
  data: T | null;
  error: string | null;
};

export async function okResult<T>(data: T): Promise<ActionResult<T>> {
  return { ok: true, data, error: null };
}

export async function failResult<T = null>(error: string): Promise<ActionResult<T>> {
  return { ok: false, data: null as T, error };
}

/* ------------------------------------------------------------------ */
/* Tournaments                                                        */
/* ------------------------------------------------------------------ */
export async function getTournaments(): Promise<Tournament[]> {
  const supabase = createServerClient();
  if (!supabase) return MOCK_TOURNAMENTS;

  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return MOCK_TOURNAMENTS;
  return data.map((t: DbTournament) => mapTournament(t));
}

export async function getTournament(id: string): Promise<Tournament | null> {
  const supabase = createServerClient();
  if (!supabase) {
    return MOCK_TOURNAMENTS.find((t) => t.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return mapTournament(data);
}

export async function getTournamentsByArena(arena: string): Promise<Tournament[]> {
  const all = await getTournaments();
  return all.filter((t) => t.arena === arena);
}

/* ------------------------------------------------------------------ */
/* Teams                                                              */
/* ------------------------------------------------------------------ */
export async function getTeams(tournamentId?: string): Promise<Team[]> {
  const supabase = createServerClient();
  if (!supabase) {
    return tournamentId
      ? MOCK_TEAMS.filter((t) => t.tournament_id === tournamentId)
      : MOCK_TEAMS;
  }

  let query = supabase.from("teams").select("*").order("created_at", { ascending: false });
  if (tournamentId) {
    query = query.eq("tournament_id", tournamentId);
  }

  const { data, error } = await query;
  if (error || !data) {
    return tournamentId
      ? MOCK_TEAMS.filter((t) => t.tournament_id === tournamentId)
      : MOCK_TEAMS;
  }
  return data.map((t: DbTeam) => mapTeam(t));
}

/* ------------------------------------------------------------------ */
/* Matches                                                            */
/* ------------------------------------------------------------------ */
export async function getMatches(tournamentId?: string): Promise<Match[]> {
  const supabase = createServerClient();
  if (!supabase) {
    return tournamentId
      ? MOCK_MATCHES.filter((m) => m.tournament_id === tournamentId)
      : MOCK_MATCHES;
  }

  let query = supabase.from("matches").select("*").order("created_at", { ascending: false });
  if (tournamentId) {
    query = query.eq("tournament_id", tournamentId);
  }

  const { data, error } = await query;
  if (error || !data) {
    return tournamentId
      ? MOCK_MATCHES.filter((m) => m.tournament_id === tournamentId)
      : MOCK_MATCHES;
  }
  return data.map((m: DbMatch) => mapMatch(m));
}

/* ------------------------------------------------------------------ */
/* Turfs                                                              */
/* ------------------------------------------------------------------ */
export async function getTurfs(): Promise<Turf[]> {
  const supabase = createServerClient();
  if (!supabase) return MOCK_TURFS;

  const { data, error } = await supabase
    .from("turfs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return MOCK_TURFS;
  return data.map((t: DbTurf) => mapTurf(t));
}

/* ------------------------------------------------------------------ */
/* Scrim posts                                                        */
/* ------------------------------------------------------------------ */
export async function getScrimPosts(arena?: string): Promise<ScrimPost[]> {
  const supabase = createServerClient();
  if (!supabase) {
    return arena
      ? MOCK_SCRIM_POSTS.filter((s) => s.arena === arena)
      : MOCK_SCRIM_POSTS;
  }

  let query = supabase.from("scrim_posts").select("*").order("created_at", { ascending: false });
  if (arena) {
    query = query.eq("arena", arena);
  }

  const { data, error } = await query;
  if (error || !data) {
    return arena
      ? MOCK_SCRIM_POSTS.filter((s) => s.arena === arena)
      : MOCK_SCRIM_POSTS;
  }
  return data.map((s: DbScrimPost) => mapScrimPost(s));
}

/* ------------------------------------------------------------------ */
/* Sponsors                                                           */
/* ------------------------------------------------------------------ */
export async function getSponsors(arena?: string): Promise<Sponsor[]> {
  const supabase = createServerClient();
  if (!supabase) {
    return arena
      ? MOCK_SPONSORS.filter((s) => s.arena === arena || s.arena === "all")
      : MOCK_SPONSORS;
  }

  let query = supabase.from("sponsors").select("*").eq("active", true).order("created_at", { ascending: false });
  if (arena) {
    query = query.or(`arena.eq.${arena},arena.eq.all`);
  }

  const { data, error } = await query;
  if (error || !data) {
    return arena
      ? MOCK_SPONSORS.filter((s) => s.arena === arena || s.arena === "all")
      : MOCK_SPONSORS;
  }
  return data.map((s: DbSponsor) => mapSponsor(s));
}

/* ------------------------------------------------------------------ */
/* Mutations (Server Actions)                                         */
/* ------------------------------------------------------------------ */

/**
 * Create a team (captain-only registration).
 */
export async function createTeam(input: {
  tournament_id: string | null;
  name: string;
  town: string;
  captain_name: string;
  captain_phone: string;
  roster?: string | null;
  payment_proof_url?: string | null;
}): Promise<ActionResult<Team>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult<Team>("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("teams")
    .insert([
      {
        tournament_id: input.tournament_id,
        name: input.name,
        town: input.town,
        captain_name: input.captain_name,
        captain_phone: input.captain_phone,
        roster: input.roster ?? null,
        payment_proof_url: input.payment_proof_url ?? null,
        payment_status: "pending",
      },
    ])
    .select()
    .single();

  if (error || !data) {
    return await failResult<Team>(error?.message ?? "Failed to create team");
  }

  return await okResult(mapTeam(data));
}

/**
 * Create a scrim post ("need player" / "need opponent").
 */
export async function createScrimPost(input: {
  arena: "turf" | "mlbb" | "bgmi";
  town: string;
  post_type: "need_player" | "need_opponent";
  message: string;
  contact_phone: string;
}): Promise<ActionResult<ScrimPost>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult<ScrimPost>("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("scrim_posts")
    .insert([
      {
        arena: input.arena,
        town: input.town,
        post_type: input.post_type,
        message: input.message,
        contact_phone: input.contact_phone,
      },
    ])
    .select()
    .single();

  if (error || !data) {
    return await failResult(error?.message ?? "Failed to create scrim post");
  }

  return await okResult(mapScrimPost(data));
}

/**
 * Create a turf booking (with optional UPI screenshot upload).
 */
export async function createTurfBooking(input: {
  turf_id: string;
  user_name: string;
  user_phone: string;
  slot: string;
  upi_reference?: string | null;
  screenshot_url?: string | null;
}): Promise<ActionResult<any>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("turf_bookings")
    .insert([
      {
        turf_id: input.turf_id,
        user_name: input.user_name,
        user_phone: input.user_phone,
        slot: input.slot,
        upi_reference: input.upi_reference ?? null,
        screenshot_url: input.screenshot_url ?? null,
        status: "pending",
      },
    ])
    .select()
    .single();

  if (error || !data) {
    return await failResult(error?.message ?? "Failed to create turf booking");
  }

  return await okResult(data);
}

/**
 * Verify / reject a team's UPI payment (organizer action).
 */
export async function verifyTeamPayment(input: {
  team_id: string;
  status: "verified" | "rejected";
}): Promise<ActionResult<Team>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult<Team>("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("teams")
    .update({ payment_status: input.status })
    .eq("id", input.team_id)
    .select()
    .single();

  if (error || !data) {
    return await failResult<Team>(error?.message ?? "Failed to update payment status");
  }

  return await okResult(mapTeam(data));
}

/**
 * Save the fee split for a tournament (organizer action).
 */
export async function updateTournamentSplits(input: {
  tournament_id: string;
  prize_pct: number;
  organizer_pct: number;
  platform_pct: number;
}): Promise<ActionResult<any>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("tournaments")
    .update({
      prize_pct: input.prize_pct,
      organizer_pct: input.organizer_pct,
      platform_pct: input.platform_pct,
    })
    .eq("id", input.tournament_id)
    .select()
    .single();

  if (error || !data) {
    return await failResult(error?.message ?? "Failed to save fee split");
  }

  return await okResult(data);
}

/**
 * Register a captain into a tournament (creates a team + marks payment pending).
 * Convenience wrapper used by the Captain Registration flow.
 */
export async function registerCaptainForTournament(input: {
  tournament_id: string;
  team_name: string;
  town: string;
  captain_name: string;
  captain_phone: string;
}): Promise<ActionResult<Team>> {
  return createTeam({
    tournament_id: input.tournament_id,
    name: input.team_name,
    town: input.town,
    captain_name: input.captain_name,
    captain_phone: input.captain_phone,
  });
}

/* ------------------------------------------------------------------ */
/* Timeout helper                                                     */
/* ------------------------------------------------------------------ */

/**
 * Race a promise against an explicit timeout so no request can hang
 * the UI forever. Rejects with a TimeoutError after `ms` milliseconds.
 */
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Request timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/* ------------------------------------------------------------------ */
/* Team Members                                                       */
/* ------------------------------------------------------------------ */

export type TeamMemberSport = "mlbb" | "bgmi" | "football";

export interface TeamMemberInput {
  team_id: string;
  sport: TeamMemberSport;
  ign: string;
  game_id?: string | null;
  server?: string | null;
  character_id?: string | null;
  phone?: string | null;
  position?: string | null;
  is_substitute?: boolean;
  order_index?: number;
}

export async function createTeamMember(input: TeamMemberInput): Promise<ActionResult<any>> {
  const supabase = createServerClient();
  if (!supabase) {
    return await failResult("Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { data, error } = await supabase
    .from("team_members")
    .insert([
      {
        team_id: input.team_id,
        sport: input.sport,
        ign: input.ign,
        game_id: input.game_id ?? null,
        server: input.server ?? null,
        character_id: input.character_id ?? null,
        phone: input.phone ?? null,
        position: input.position ?? null,
        is_substitute: input.is_substitute ?? false,
        order_index: input.order_index ?? 0,
      },
    ])
    .select()
    .single();

  if (error || !data) {
    return await failResult(error?.message ?? "Failed to add team member");
  }

  return await okResult(data);
}

/**
 * Upload a file to Supabase Storage and return the public URL.
 * Browser-only (uses createBrowserClient). Returns null on failure without throwing.
 */
export async function uploadToStorage(input: {
  bucket: string;
  file: File;
  path?: string;
}): Promise<{ url: string | null; error: string | null }> {
  const supabase = createBrowserClient();
  if (!supabase) {
    return { url: null, error: "Supabase not configured for file upload" };
  }

  const fileName = input.path ?? `${Date.now()}-${input.file.name.replace(/\s+/g, "_")}`;

  const { error } = await supabase.storage.from(input.bucket).upload(fileName, input.file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    return { url: null, error: error.message ?? "Upload failed" };
  }

  const { data } = supabase.storage.from(input.bucket).getPublicUrl(fileName);
  return { url: data.publicUrl, error: null };
}

/* ------------------------------------------------------------------ */
/* Mapping helpers                                                    */
/* ------------------------------------------------------------------ */

function mapTournament(t: DbTournament): Tournament {
  return {
    id: t.id,
    title: t.title,
    arena: t.arena,
    town: t.town ?? "Kumbi",
    entry_fee: Number(t.entry_fee ?? 0),
    max_teams: Number(t.max_teams ?? 0),
    prize_pct: Number(t.prize_pct ?? 0),
    organizer_pct: Number(t.organizer_pct ?? 0),
    platform_pct: Number(t.platform_pct ?? 0),
    sponsor_name: t.sponsor_name ?? null,
    sponsor_bonus: Number(t.sponsor_bonus ?? 0),
    room_id: t.room_id ?? null,
    room_pass: t.room_pass ?? null,
    upi_id: t.upi_id ?? null,
    status: t.status ?? "open",
    start_date: t.start_date ?? null,
    created_at: t.created_at ?? new Date().toISOString(),
  };
}

function mapTeam(t: DbTeam): Team {
  return {
    id: t.id,
    tournament_id: t.tournament_id,
    name: t.name,
    town: t.town ?? "Kumbi",
    captain_name: t.captain_name,
    captain_phone: t.captain_phone,
    roster: t.roster ?? null,
    payment_proof_url: t.payment_proof_url ?? null,
    payment_status: t.payment_status ?? "pending",
    bgmi_points: Number(t.bgmi_points ?? 0),
    bgmi_finishes: Number(t.bgmi_finishes ?? 0),
    created_at: t.created_at ?? new Date().toISOString(),
  };
}

function mapMatch(m: DbMatch): Match {
  return {
    id: m.id,
    tournament_id: m.tournament_id,
    round: Number(m.round ?? 0),
    match_number: Number(m.match_number ?? 0),
    team_a_id: m.team_a_id ?? null,
    team_b_id: m.team_b_id ?? null,
    winner_id: m.winner_id ?? null,
    score_a: Number(m.score_a ?? 0),
    score_b: Number(m.score_b ?? 0),
    proof_url: m.proof_url ?? null,
    scheduled_at: m.scheduled_at ?? null,
    created_at: m.created_at ?? new Date().toISOString(),
  };
}

function mapTurf(t: DbTurf): Turf {
  return {
    id: t.id,
    name: t.name,
    town: t.town,
    address: t.address ?? null,
    rate_per_hour: Number(t.rate_per_hour ?? 0),
    whatsapp_phone: t.whatsapp_phone ?? null,
    created_at: t.created_at ?? new Date().toISOString(),
  };
}

function mapScrimPost(s: DbScrimPost): ScrimPost {
  return {
    id: s.id,
    arena: s.arena,
    town: s.town ?? "Kumbi",
    post_type: s.post_type ?? "need_player",
    message: s.message,
    contact_phone: s.contact_phone,
    created_at: s.created_at ?? new Date().toISOString(),
  };
}

function mapSponsor(s: DbSponsor): Sponsor {
  return {
    id: s.id,
    name: s.name,
    arena: s.arena ?? "all",
    banner_text: s.banner_text,
    whatsapp_link: s.whatsapp_link ?? null,
    active: s.active ?? true,
    created_at: s.created_at ?? new Date().toISOString(),
  };
}
