# IYERN query and publication-status repair

Rapid search and category changes previously built each navigation from the same rendered query string. One change could erase the other. The filter navigation also dropped the current page fragment, and Clear filters removed unrelated query parameters.

The queued query hook composes pending edits, preserves unrelated parameters, the fragment and location state, and rebases after browser navigation. Clear removes only `q` and `category`. Tests cover combined edits, clear followed by another edit, back/forward navigation and the real IYERN page. The page regression failed against the original source with the search term and fragment missing, then passed with the repair.

The journal copy now describes its proposed status, unconfirmed publication date and capacity-dependent mentorship. A historical planned date and a promise of mentorship for every submission were not evidence of accepted papers, a staffed editorial board or universal mentor capacity. Submission routes and publication permission checks remain in place.

Local validation on 26 December 2026:

- 397 Vitest tests, 99 Node contract tests and 12 release-toolchain tests passed.
- ESLint and both TypeScript configurations passed.
- The production build stopped at its existing public-environment validator: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_AUTH_REDIRECT_ORIGIN` were not supplied in this isolated checkout. No placeholder credentials or relaxed validator were used.
- These local checks do not certify provider configuration, live authentication, application forms, RLS, database backup/restore or production deployment. CI and the provider preview must validate the exact committed candidate.

The earlier integration PRs are not replayed wholesale. This change addresses the remaining current IYERN behavior in isolation.

## Existing dependency audit failure and patch

The first PR CI run stopped on two React Router advisories in the retained 7.18.4 dependency. The candidate updates react-router-dom/react-router to 7.18.8 and its set-cookie-parser dependency to 2.7.3. The production audit now reports zero advisories. The threshold and workflow remain unchanged. References: [route-manifest advisory](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) and [deserialization advisory](https://github.com/advisories/GHSA-qhgm-jj2j-75wj). The patched candidate is revalidated with Node 22.23.2/npm 10.9.8, matching CI. The provider preview currently requires Vercel sign-in; an HTTP 200 from that login page is not portal verification.
