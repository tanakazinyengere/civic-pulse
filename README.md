# Civic Pulse

**Speak Up. Step Up. Power Up.**

Civic Pulse is a community-powered civic advocacy app. Residents report local
issues — potholes, broken streetlights, sewage overflows, water outages and
illegal dumping — pin them to a live OpenStreetMap map, and rally neighbours to
get them fixed.

## Features

- **Live OpenStreetMap map** with status-coloured pins and popups.
- **3D city view** with extruded buildings, tilted pins and 3D report popups
  (MapLibre GL + OpenFreeMap), falling back to streets/satellite on devices
  without WebGL.
- **Geotagged photo reports.** Photos are read for EXIF GPS data, falling back
  to the device location, then compressed and stored in Supabase Storage.
- **Partner and ambassador applications** tied to a signed-in account, with a
  review queue in the admin dashboard.
- **Organisation pages** with a public profile, followers, a configurable
  category list, and a separate verification workflow (grey registered, green
  verified, orange institutional) with reviewer notes and audit history.
- **Community leaderboard** ranking real reporters by reports and votes.
- **Comments and voting** on reports.
- **Multi-language UI** (18 languages), dark mode, and a mobile-first layout.
- **Civic levels and badges** that reward participation.

## Tech stack

- Vite + React 18 + TypeScript
- Tailwind CSS + shadcn/ui + Radix primitives
- Leaflet + OpenStreetMap tiles
- Supabase (auth, Postgres, storage, realtime)
- Framer Motion, lucide-react icons

## Getting started

```bash
npm install
npm run dev
```

Create a `.env` file with your Supabase project credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Apply the SQL in `supabase/migrations/` to your Supabase project, then run:

```bash
npm run build
```

## Notes

- Report photos are uploaded to the `avatars` storage bucket under
  `{user_id}/reports/`. Make sure the bucket exists and allows authenticated
  uploads to that prefix.
- Map tiles and geocoding use OpenStreetMap and Nominatim. Please keep usage
  within their public usage policies. The 3D view uses OpenFreeMap vector tiles
  and MapLibre GL.

## Product expansion

The platform expansion (organisations, officers, intelligence, campaigns) is
specified in [`docs/PALSE_EXPANSION.md`](docs/PALSE_EXPANSION.md) and
[`docs/PALSE_BUILD_INSTRUCTIONS.md`](docs/PALSE_BUILD_INSTRUCTIONS.md).
[`docs/PALSE_IMPLEMENTATION_ASSESSMENT.md`](docs/PALSE_IMPLEMENTATION_ASSESSMENT.md)
maps that specification onto the current codebase and tracks the phased plan.

## Author

Built by Shuntel Tanya in partnership with Snashco LLC (Tanaka Zinyengere)
