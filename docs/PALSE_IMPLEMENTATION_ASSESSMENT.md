# PALSE — Implementation Assessment

Companion to [`PALSE_EXPANSION.md`](./PALSE_EXPANSION.md) and
[`PALSE_BUILD_INSTRUCTIONS.md`](./PALSE_BUILD_INSTRUCTIONS.md).

This is the internal assessment the build instructions ask for: what already
exists in Civic Pulse, what can be reused, what needs extending, and the order in
which the expansion should land. It is deliberately short — it exists to keep
future work aligned, not to duplicate the specification.

## 1. What the existing application already provides

| Area | Current implementation | Reuse for the expansion |
| --- | --- | --- |
| Framework | Vite + React 18 + TypeScript, React Router v6 | Keep |
| Design system | Tailwind + shadcn/ui + Radix, `liquid-glass` primitives, `BrandMark` | Keep, extend |
| Auth | Supabase Auth plus a local demo session (`civicpulse_demo_session_v1`) | Keep; reuse for every new flow |
| Profiles | `profiles` table, `useAuth()` exposes `user`, `profile`, `isAdmin`, `isMunicipality` | Role/membership checks start here |
| Reports | `issues`/reports with photo, category, location, status (`open`, `in-progress`, `resolved`), votes, comments | Single source of truth; never duplicate |
| Map | Leaflet + OSM/Esri tiles, status pins, popups, filter plumbing | Kept for streets/satellite |
| 3D map | **New:** MapLibre GL + OpenFreeMap vector tiles, extruded buildings, 3D pins | Extend for heatmaps, clustering |
| Feed | Dashboard sheet, recommendations, `TopVoices` | Extend into mixed feed |
| Notifications | In-app header notifications (`AppNotification`) | Extend with campaign/event types |
| i18n | 27 generated packs + hand-written packs, `t()` | Every new string goes through `t()` |
| Applications | Partner + ambassador forms store to localStorage (`civicpulse_partner_applications_v1`, `civicpulse_ambassador_applications_v1`) with an append-only review history | Promote to backend tables |
| Organisations | Public directory + profile pages, account-owned, follower counts, configurable categories, verification workflow with audit history (`civicpulse_organizations_v1`) | Extend into workspace, campaigns and intelligence |

## 2. What must be extended (not rebuilt)

1. **Identity** — one personal account that can hold organisation and officer
   memberships. Today `profiles.user_type` is a single string; the expansion
   needs a memberships concept rather than more values on that field.
2. **Report lifecycle** — public three-state status must stay. Internal states
   map onto it (see spec §13) and need an audit trail table, not a rewrite.
3. **Map** — the 3D view now uses real vector data. Heatmaps, clustering and
   area selection belong on the same MapLibre instance rather than a new map.
4. **Admin** — the existing `/admin` dashboard already reviews municipality and
   sponsor requests; organisation/officer application queues slot into it.
5. **Applications** — partner/ambassador forms are a natural first step of the
   organisation-application workflow. They now require sign-in and record the
   applicant's user id so the system can remember them.

## 3. New domain concepts (backend)

Suggested tables, each introduced only when the phase that needs it starts:

- `organizations`, `organization_members`, `organization_applications`
- `institution_memberships`, `officer_applications`, `departments`
- `campaigns`, `campaign_updates`, `campaign_routes`
- `events`, `event_registrations`
- `interventions`, `intervention_evidence`
- `saved_intelligence_views`
- `report_status_history` (append-only audit)
- `audit_log`

All are extensions around the existing `profiles` and reports tables. No
duplicate report tables, no second auth system.

## 4. Constraints in this environment

- Supabase schema changes require service-role credentials that are not present
  here. New flows therefore write through a small local adapter with the same
  shape as the eventual table rows, so swapping the adapter for Supabase calls
  later does not change the UI. Organisations and their verification events use
  the same pattern in `src/lib/organisations.ts`.
- The 3D view depends on OpenFreeMap vector tiles and WebGL. Streets/satellite
  stay on Leaflet, so the app still works if WebGL is unavailable.
- Demo mode must keep working; every new screen has an honest empty state.

## 5. Phased plan

**Phase 1 — foundation (in progress)**

- [x] 3D map view (buildings, pins, popups)
- [x] Partner/ambassador applications require sign-in and remember the applicant
- [x] Admin queue for programme applications
- [x] Application review history with reviewer notes
- [x] Organisation registration + public page
- [x] Verification workflow + audit history

**Phase 2 — organisation experience**

- [ ] Organisation workspace shell + workspace switcher
- [ ] Intelligence overview from real reports (counts, categories, hotspots)
- [ ] Campaigns and events (create, discover, register)

**Phase 3 — officer and intelligence operations**

- [ ] Officer application + authorisation
- [ ] Report assignment and internal lifecycle
- [ ] Heatmaps, clustering, saved views
- [ ] Route planning and field teams

**Phase 4 — advanced intelligence**

- [ ] Classification suggestions, duplicate detection, anomaly alerts
- [ ] Impact measurement and public impact dashboard

## 6. Guardrails

- Never remove or bypass the citizen reporting flow.
- Never gate community features behind organisation features.
- Authorisation belongs on the backend; UI checks are cosmetic only.
- Every new number shown in a dashboard must come from stored activity, with its
  reporting period visible.
- If something is not built yet, label it as unavailable rather than faking it.
