# Project: Manipur Turf & Esports (Kumbi • Bishnupur • Imphal)

## Vision & Architecture
A dark-mode, mobile-first web app (PWA) for hyperlocal sports and esports in Manipur.
Zero clutter: strictly separated Arenas with a clean Home Hub.

## Core Routes
- `/` — Home Hub: Town filter chips (`All`, `Kumbi`, `Moirang`, `Bishnupur`, `Imphal`) + 3 big Arena cards (Turf & Football, MLBB, BGMI).
- `/turf` — Turf & Football Arena: Turf slot directory (WhatsApp booking links), "Need 1 Player / Scrim" board, 7-a-side cups, sponsor banner slot.
- `/mlbb` — MLBB Arena: 5v5 knockout brackets (auto-advancing), Private Captain Room ID/Pass vault, sponsor banner slot.
- `/bgmi` — BGMI Arena: Squad points table (placement + finish points auto-sort), end-game screenshot upload proof, sponsor banner slot.
- `/organizer` — Organizer Hub: Create tournament, customizable transparent fee split (Prize Pool % / Organizer % / Platform %), sponsor banner editor, one-tap UPI payment verification.

## Tech Stack
- Next.js (App Router, TypeScript), Tailwind CSS, Lucide React
- Supabase (DB + Auth + Storage for UPI/match screenshots)
- Aesthetic: Dark-themed, minimalist UI (`#09090b` background, `#18181b` cards, emerald `#10b981` for Turf, amber `#f59e0b` for MLBB, rose `#f43f5e` for BGMI). No clutter.

## Key Product Rules
1. Captain-only registration (no forcing all 5–7 players to create accounts).
2. Radical transparency: Every tournament page displays the exact Prize Pool / Organizer / Platform fee split bar and sponsor bonus.
3. Payment flow (V1): Manual UPI QR code display + screenshot upload + 1-tap Organizer approval.
4. Mobile-first & screenshot-ready: Brackets and standings must look clean enough for captains to screenshot and post on WhatsApp Status.