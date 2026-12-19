"use server";

import { createServerClient } from "@/lib/supabase";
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
