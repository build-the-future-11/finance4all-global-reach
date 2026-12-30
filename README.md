# Finance4All Global Reach

> **Canonical FinanceMeta/Finance4All portal source:** `build-the-future-11/finance4all-global-reach`  
> `build-the-future-11/FinanceMeta-Landing` and `build-the-future-11/FinanceMeta-Global` are separate sibling surfaces; do not use them as the portal deployment source unless a task explicitly targets those repositories.

Student finance learning site and **Supabase-powered member portal**.

**Deployment target:** Vercel. Current production certification remains pending; see [FINAL_RELEASE_REPORT.md](FINAL_RELEASE_REPORT.md).

**Runtime:** Node.js 22.12 or newer and npm 10.9.8. The release contract rejects older Node
versions, alternate package managers, and conflicting lockfiles.

## Portal modules

| Route | Feature |
|-------|---------|
| `/portal` | Dashboard |
| `/portal/debriefed` | News + digest prefs |
| `/portal/labs` | Research projects + apply |
| `/portal/pathways` | Opportunities, studios, essays |
| `/portal/events` | Chapters + events |
| `/portal/network` | Profiles + connections |
| `/portal/settings` | Profile settings, personal-data export, deletion requests |
| `/portal/admin` | Content management and account-deletion review queue (admin only) |
| `/evidence` | Public release, program, and research evidence boundary |

## Vercel deploy (required env vars)

```
VITE_SUPABASE_URL=https://pnemeegkwyaicsbnbnmg.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
VITE_AUTH_REDIRECT_ORIGIN=https://finance4all-global-reach.vercel.app
```

Add this exact redirect URL in Supabase:
`https://finance4all-global-reach.vercel.app/auth/callback`

Full guide: **[DEPLOYMENT.md](DEPLOYMENT.md)**

## Local dev

```bash
npm ci
cp .env.example .env   # add Supabase keys
npm run validate:env
npm run dev
```

## Component catalog

Storybook documents the portal's shared UI primitives with the production Tailwind theme and
automatic accessibility checks enabled.

```bash
npm run storybook
npm run build-storybook
```

## Stack

React · Vite · Tailwind · shadcn/ui · Storybook · Supabase · TanStack Query

## Production certification

The normal CI suite uses a deterministic browser-safe configuration fixture. A separate manually
triggered `Production Auth Certification` workflow signs in two non-privileged test identities
against the live portal and verifies session separation and logout protection. Configure the four
`E2E_MEMBER_A_*` and `E2E_MEMBER_B_*` repository secrets before running it; never commit test
credentials.

Database authorization is independently checked by
`supabase/tests/two_identity_rls_certification.sql` and
`supabase/tests/account_lifecycle_rls_certification.sql`. They exercise independent member
identities and an admin inside transactions ending in `ROLLBACK`, so certification does not retain
mutations. The account request does not pretend to delete an identity: an operator must perform the
privileged Supabase Auth deletion after review, which then cascades member-owned data.

The two-identity suite creates synthetic ordinary members inside a transaction,
inventories every canonical public table, exercises owner and cross-member
mutations, and ends with `ROLLBACK`. Configure the canonical project's database connection as the
`FINANCEMETA_DATABASE_URL` Actions secret and run `Production RLS Certification`; the retained log
must end in `result=PASS` before the production authorization gate is considered complete.

`npm run test:e2e` runs real Chromium interactions plus Axe against every public entry and recovery
route. These browser checks complement the component and source-contract tests; they do not replace
the credentialed production workflow.

The current evidence and remaining external blockers are tracked in
[`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md).

Release builds require a clean Git checkout, including untracked source files,
before writing `dist/release-revision.json`. Commit reviewed changes first; use
`npm run build:dev` for an ordinary development bundle without a release receipt.
Production RLS certification parses the database host and user identity and
requires TLS; project text embedded in a foreign URL is rejected.

Portal search filters authorized records before applying result limits. It
searches after a short typing pause, ranks the returned matches by title, and
reports backend failures explicitly. Inputs are limited to 128 characters;
asterisk wildcard searches and control characters are rejected. Results remain
bounded to 20 matching candidates per category and 12 displayed matches.
The account-review queue supports status filtering and incremental loading.

## Workspace additions

`/portal/learn`, `/portal/research`, `/portal/apply`, `/portal/collaboration` and `/portal/intake-review` provide private learning state, application drafts/history, research participation and invitation-based project tasks. Source is under `src/pages/portal`, shared hooks under `src/hooks/portal`, and database migrations/tests under `supabase/`. Server-side grants, policies and triggers enforce ownership, revision checks and reviewer/manager authority.

Run `npm test`, `npm run typecheck` and `npm run lint` before committing; run `npm run build` from the clean commit. The build requires the documented public environment values. CI fixtures are not production credentials. All migrations through `20260924160333_project_collaboration.sql` need deployment review and live certification before these features can be enabled in production.

## License

No standalone portal license is present. The rights holder must select reuse terms before an openly licensed distribution. Public GitHub visibility does not itself grant those rights.

## Candidate publication and abuse controls

The October candidate defaults database content to draft, adds an audited administrator review queue and enforces atomic per-account activity budgets. See [control limits, scope and rollout](docs/PUBLICATION_AND_ABUSE_CONTROLS.md). The canonical live database and controlled-account checks remain blocked; Draft PR #162 is not a production release.

Hosted QA includes three browser engines, responsive publication review, read-only public route checks and constrained production-build mobile measurements. Fixtures certify UI behavior only. Use `npm run test:e2e`, `npm run test:performance` after a clean build, and `npm run test:public-qa` for the explicitly pinned public-site revision. Results and traces are retained as workflow artifacts.

## Public project catalog

The December 2026 update links 88 research/tool records and the separate 48-record program portfolio. These 136 entries include related plans and must not be presented as 136 distinct or completed studies. The 49 recovered quantitative proposals remain marked Proposed and not evaluated. Retained development results, software prototypes, archived concepts and unresolved scopes have separate labels.

The public snapshots contain only project names, questions, topics, status and public routes. They exclude private evidence paths, contact information and private repository links. FinanceMeta owns the full briefs; the portal and IYERN display the same public snapshot. Research evidence and independent validation remain separate from website checks.

The explorer supports text search, collection/status filters, reset and progressive loading. Its snapshot is `src/components/project-catalog/public-project-catalog.json`; refresh it from FinanceMeta’s exporter. `VITE_FINANCEMETA_URL` can select a preview origin; its default is the canonical public FinanceMeta site.
