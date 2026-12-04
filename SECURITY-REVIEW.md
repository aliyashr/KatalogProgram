# Security and Quality Inspection

Inspection date: 2026-12-04 (Asia/Jakarta)

The inspection covered application source, configuration, locked npm dependencies, functional
bugs, security weaknesses, and efficiency. Application source, configuration, and dependency
files were not changed. Dependencies, builds, and targeted runtime checks were run in an
isolated temporary copy; only this report was subsequently updated in the repository.

Findings below distinguish source review from local reproduction. Runtime checks used a mock
database and did not access production services. Dependency advisory severity is the upstream
rating, not a claim that the application exposes an equally severe attack path. No public API
remote-code-execution path was established during this inspection.

## Functional bugs

### BUG-01 — Failed logout is presented as successful

- **Priority:** MEDIUM; also affects session security.
- **Evidence:** [src/features/auth/api.ts](src/features/auth/api.ts), lines 43–53, catches every
  logout error, clears client cache, and sets the current user to `null`.
  [AdminLayout.tsx](src/components/layout/AdminLayout.tsx), lines 24–28, then navigates to login.
- **Local reproduction:** a simulated network failure caused logout to resolve successfully
  and clear frontend authentication state while the mock server session remained valid.
- **Impact:** if the request never reaches the server, the HTTP-only cookie is not cleared
  and the session can remain usable until its seven-day expiry. Reloading after connectivity
  returns can restore access without a new login.
- **Recommendation:** surface logout failure and provide retry; distinguish clearing local
  state from confirmed server-side session revocation.

### BUG-02 — Concurrent edits can overwrite another admin's changes

- **Priority:** MEDIUM; source-review finding.
- **Evidence:** [server/routes/admin.ts](server/routes/admin.ts), lines 65–70, updates the full
  validated payload using only the program ID. It does not compare a revision or the previous
  `updated_at` value. The edit query also uses `staleTime: Infinity` in
  [src/features/admin/api.ts](src/features/admin/api.ts), lines 24–30.
- **Impact:** two admins can load the same program; the later save can overwrite changes made
  by the first admin without a conflict warning.
- **Recommendation:** require a matching revision or previous update timestamp and return a
  conflict response when the stored version has changed. No real-database concurrency test
  was performed.

### BUG-03 — Form validation accepts values rejected by the server

- **Priority:** LOW.
- **Evidence:** [programSchema.ts](src/features/admin/programSchema.ts) permits unrestricted
  strings for several text fields, whereas [server/programPayload.ts](server/programPayload.ts)
  limits text to 20,000 characters and also imposes collection and other field limits.
- **Local reproduction:** a form with a 20,001-character `about` value passed the frontend
  schema and failed the server payload schema.
- **Impact:** users discover some invalid values only after submitting the form.
- **Recommendation:** align frontend and server validation limits and show field-specific
  feedback before submission.

## Security findings

### SEC-01 — Uploaded guides are public independently of publication status

- **Priority:** MEDIUM; higher confidentiality impact if draft documents must remain private.
- **Evidence:** [server/app.ts](server/app.ts), lines 73–83, serves the guides directory without
  a session or program-publication check and sends `Cache-Control: public, max-age=86400`.
  [server/routes/guides.ts](server/routes/guides.ts) writes uploads immediately, without a
  database relationship to a program.
- **Local reproduction:** an authenticated upload under an unpublished-draft folder returned
  `201`; an anonymous GET of its URL returned `200` before any program referenced the upload.
- **Impact:** anyone who knows the URL can download the file. Unpublishing or deleting a
  program does not revoke the file URL, and previously cached copies can remain accessible.
- **Recommendation:** decide whether draft guides are private. If so, store them outside the
  public static directory and authorize downloads according to publication or admin access.
  If all uploads are intentionally public, make that behavior explicit in the admin workflow.

### SEC-02 — Login throttling does not reserve capacity for in-flight attempts

- **Priority:** MEDIUM.
- **Evidence:** [server/routes/auth.ts](server/routes/auth.ts), lines 35–49, checks the limiter
  before asynchronous database/password verification and records a failure only afterward.
- **Local reproduction:** with delayed mock database responses, 12 parallel failed login
  requests all reached verification and returned `401`, despite the configured limit of five.
  A subsequent request returned `429`.
- **Impact:** a burst can exceed the intended attempt limit and consume database and Argon2
  resources before the first failures are counted. This does not establish sustained bypass
  after the failure count has reached the limit.
- **Recommendation:** atomically reserve attempts or limit concurrent verification, alongside
  the existing failure-based policy.

### SEC-03 — Compose gives the application database superuser credentials

- **Priority:** MEDIUM; configuration finding, not verified against a running database.
- **Evidence:** [docker-compose.yml](docker-compose.yml), lines 13–15 and 30–31, initializes
  `POSTGRES_USER=katalog` and connects the application using that same role. On a fresh data
  directory, the [official PostgreSQL image](https://github.com/docker-library/docs/blob/master/postgres/README.md#postgres_user)
  creates `POSTGRES_USER` with superuser privileges. Existing volumes may have different roles.
- **Impact:** compromise of the application or its database credentials can grant more database
  privileges than normal catalog operations require.
- **Recommendation:** use a restricted application role and separate migration/administration
  credentials.

### SEC-04 — PDF validation checks only the signature prefix

- **Priority:** LOW.
- **Evidence:** [server/routes/guides.ts](server/routes/guides.ts), line 12, checks only whether
  the first five bytes equal `%PDF-`.
- **Local reproduction:** an incomplete file containing that prefix followed by plain text
  was accepted with `201`.
- **Impact:** the check does not establish that a file is a valid or safe PDF. No XSS or code
  execution was demonstrated by this check.
- **Recommendation:** validate PDF structure and apply scanning where document trust requires
  it; do not treat a matching signature as proof of document safety.

### Controls verified or observed

- Local requests to admin endpoints without a session returned `401`.
- A login request with a different Origin returned `403`.
- Source review found Argon2 password hashing, hashed server-side session tokens, HTTP-only
  cookies with `SameSite=Lax` and production `Secure`, and Helmet/CSP configuration.
- No direct SQL-injection, HTML-injection, or unauthenticated admin-write path was identified
  in the inspected source. This is not a guarantee that such vulnerabilities are absent.

## Dependency versions and CVE advisories

Versions come from `package-lock.json`. Advisory details were checked online on the inspection
date. Minimum patched versions below address the individual advisory; they are not a tested
upgrade plan for the entire dependency tree.

| Severity | Locked package/version | CVE / advisory | Applicability and minimum patch |
|---|---|---|---|
| CRITICAL | `tinypool` 1.1.1 via `vitest` 3.2.7 | [CVE-2026-104848 / GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) | Worker-option prototype-pollution gadget can lead to RCE; requires an additional prototype-pollution primitive. Development/test tooling. Patched in `2.1.1`. |
| CRITICAL | `tinypool` 1.1.1 via `vitest` 3.2.7 | [CVE-2026-104849 / GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr) | RCE gadget involving inherited `run()` options; additional prototype pollution and a qualifying options object are required. Development/test tooling. Patched in `2.1.2`, which also covers the preceding advisory. |
| HIGH | `effect` 3.20.0 via `@prisma/config` 7.10.1 and `prisma` 7.10.1 | [CVE-2026-121707 / GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw) | ReDoS in `Schema.TemplateLiteral`. Present in production dependencies through Prisma CLI/config; no untrusted HTTP-input path to the affected function was established. Patched in `3.22.1`. |
| HIGH | `react-router` 6.30.6 via `react-router-dom` 6.30.6 | [CVE-2026-139998 / GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) | Excessive CPU consumption during route matching. The application uses browser routing, so direct impact is primarily on the user's tab. Patched in `7.18.3` or `8.3.1`. |
| MODERATE | `react-router` 6.30.6 | [CVE-2026-53669 / GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6) | Open redirect via backslash normalization; a bypass of the earlier CVE-2025-68470 fix. No attacker-controlled external navigation path was established. Patched in `7.18.0`. |
| MODERATE | `react-router` 6.30.6 | [CVE-2026-139997 / GHSA-7m2v-44vx-v55w](https://github.com/advisories/GHSA-7m2v-44vx-v55w) | Open redirect via tab characters; requires an attacker-controlled redirect destination. That flow was not found in the inspected application. Patched in `7.18.3` or `8.3.1`. |
| MODERATE | `react-router` 6.30.6 | [CVE-2026-53666 / GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg) | Constructor injection during SSR hydration. Manual SSR/hydration was not found in this SPA. Patched in `7.18.0`. |
| MODERATE | `@vitest/mocker` 3.2.7 / `vitest` 3.2.7 | [CVE-2026-84373 / GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) | Arbitrary file read through redirect mocks in specific exposed plugin configurations. Those plugin configurations were not found. Patched in `4.1.11` or `5.0.0-rc.2`. |
| MODERATE | `@vitest/mocker` 3.2.7 | [CVE-2026-112949 / GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) | Code injection via unauthenticated manual mock registration in the interceptor plugin. That plugin configuration was not found. Patched in `4.1.12` or `5.0.3`. |

Audit results:

- `npm.cmd audit --package-lock-only --ignore-scripts --json`: **8 affected package nodes**
  (2 critical, 4 high, 2 moderate), representing the nine distinct advisories above. A single
  advisory can affect multiple parent nodes, and one package can have multiple advisories.
- `npm.cmd audit --package-lock-only --omit=dev --ignore-scripts --json`: **3 high package
  nodes** in the `prisma` → `@prisma/config` → `effect` chain, from one underlying advisory.
- React Router is declared under `devDependencies` but is bundled into the production SPA;
  omitting development dependencies from the npm audit does not remove its browser exposure.
- Audit suggested major upgrades to React Router and Vitest, and a Prisma downgrade to
  `6.12.0`. These are automated suggestions, not validated remediation. Check compatibility
  and the resulting lockfile rather than applying `npm audit fix --force` without review.

## Efficiency and effectiveness

### EFF-01 — Full and duplicate data fetches for counts and open-program lists

[src/features/programs/api.ts](src/features/programs/api.ts), lines 38–43, downloads complete
program DTOs to count programs per category in the browser. Lines 95–104 fetch programs and
categories again under a separate open-program query key instead of reusing those query caches.

**Recommendation:** expose lightweight aggregate counts and share cached source queries for
derived views. Avoid transferring descriptions, timelines, and schemes merely to count records.

### EFF-02 — Unbounded list endpoints return complete records

[server/routes/public.ts](server/routes/public.ts), lines 29–35, and
[server/routes/admin.ts](server/routes/admin.ts), lines 38–40, use `findMany` without pagination
or a lightweight list projection. Every result includes detail fields and JSON collections.

**Recommendation:** introduce bounded pagination and separate list/detail DTOs as the catalog
grows. No production load benchmark was performed; this is a scaling risk identified in code.

### EFF-03 — Uploaded files have no reference tracking or cleanup

[server/routes/guides.ts](server/routes/guides.ts) writes files immediately. Replacing or
detaching a guide, abandoning an unsaved form, or deleting a program does not remove the file.
The delete route in [server/routes/admin.ts](server/routes/admin.ts) only deletes the DB row.

**Recommendation:** track upload references and clean up unreferenced files after a suitable
retention period. This also supports enforcing publication-based access in SEC-01.

### QA-01 — The repository does not provide a runnable regression-test suite

No test files were tracked. [.gitignore](.gitignore), lines 26–39, excludes test patterns,
test setup directories, and E2E tooling. [vite.config.ts](vite.config.ts) still refers to
`src/test/setup.ts` and `server/test/globalSetup.ts`, which are absent from the checkout.
`npm.cmd test` ran Vitest but exited with code 1: `No test files found`.

**Recommendation:** commit the intended tests and their setup/configuration so a fresh checkout
and CI can reproduce verification. The temporary inspection checks do not replace a maintained
regression-test suite.

## Recommended remediation order

1. Correct failed-logout handling and decide/enforce confidentiality rules for draft guides.
2. Enforce login verification limits for concurrent requests.
3. Update affected dependencies with compatibility checks; prioritize actual browser exposure
   and development/CI trust boundaries, and use a restricted application database role.
4. Add concurrent-edit protection and align frontend/backend validation.
5. Restore a tracked test suite, then improve list payloads, cache reuse, and upload cleanup.

## Verification and limitations

| Check | Result |
|---|---|
| Dependency installation in temporary copy | `npm.cmd ci --ignore-scripts --no-audit --no-fund` completed. |
| Lint | `npm.cmd run lint` passed. |
| Production build | `npm.cmd run build` passed, including Prisma generation, TypeScript checks, Vite, and server bundling. Rollup emitted non-fatal annotation warnings from Zod. |
| Repository test command | `npm.cmd test` failed with exit code 1 because no test files were found. |
| Targeted local checks | Reproduced public access to unattached uploads, prefix-only PDF acceptance, the parallel-login limitation, failed-logout behavior, and frontend/backend text-limit mismatch. Confirmed unauthenticated admin rejection and cross-origin login rejection. |
| Repository integrity at end of inspection | Working tree was clean; source, configuration, and lockfile were unchanged. This report was updated afterward. |

Build and targeted checks used Node.js `24.14.1` on Windows in a temporary copy. Initial
sandbox permission failures were resolved by rerunning the affected audit/build/test commands
with the required access; they were not treated as application defects. No inspection harness
or generated application code was added to the repository.

No real database integration, production penetration test, production load test, Docker build,
or Node.js 22 container execution was performed. Docker uses mutable `node:22-bookworm-slim`
and `postgres:16-alpine` tags; exact deployed image digests and runtime server versions were
not available. OS-image, deployed Node.js, PostgreSQL, Nginx, and infrastructure CVEs therefore
remain outside the verified results. Audit findings are a dated snapshot and should be checked
again before remediation or deployment.
