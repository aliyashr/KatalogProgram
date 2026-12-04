# Security and Quality Inspection

Inspection date: 2026-12-04

This was a read-only inspection of the application source, configuration, and locked npm
dependencies. No vulnerability was confirmed as directly exploitable through an application
endpoint during source review. `npm audit` did report affected dependency versions; applicability
depends on the listed package and execution context.

## Dependency advisories

| # | Severity | Package/version | Advisory | Context |
|---|----------|-----------------|----------|---------|
| 1 | CRITICAL | `tinypool` 1.1.1 via `vitest` 3.2.7 | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3), [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr) | Prototype-pollution gadget can lead to RCE. Development/test tooling only; risk depends on running untrusted tests or worker options. |
| 2 | HIGH | `@prisma/config` 7.10.1 with `effect` 3.20.0 | [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw) | ReDoS in `Schema.TemplateLiteral`. Present in the production dependency tree, though relevant exposure is mainly during Prisma CLI schema/config processing rather than ordinary API requests. |
| 3 | HIGH | `react-router` / `react-router-dom` 6.30.6 | [GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) | ReDoS in trailing-slash handling. The package is bundled into the browser SPA; impact is primarily client-side. |
| 4 | MODERATE | `react-router` / `react-router-dom` 6.30.6 | [GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6) / CVE-2025-68470, [GHSA-7m2v-44vx-v55w](https://github.com/advisories/GHSA-7m2v-44vx-v55w), [GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg) | Redirect normalization and SSR hydration advisories. No dynamic redirect flow or SSR was identified in the inspected SPA, so application-level exposure is not confirmed. |
| 5 | MODERATE | `@vitest/mocker` 3.2.7 | [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9), [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) | Path traversal/arbitrary file read and code injection in mock registration. Development/test tooling only. |

`npm audit` reported 8 affected package nodes (2 moderate, 4 high, 2 critical); advisories can
affect multiple nodes in a dependency chain. `npm audit --omit=dev` still reported the Prisma
dependency chain. The audit output recommended a major React Router upgrade, so compatibility
should be checked before applying automated dependency changes.

## Other findings

- **Efficiency:** the home page's category-count query downloads complete program DTOs and counts
  them in the browser. The open-programs query uses a separate query key and fetches the programs
  again; it also fetches categories independently. This duplicates requests and full payloads.
- **Test coverage/verification:** no test files were tracked by Git, while `.gitignore` excludes
  test file patterns and test directories. The local lint command could not start because
  `eslint-plugin-react-refresh` was unavailable; the test command could not start because Vitest
  was unavailable. Thus this inspection did not establish a passing lint or test baseline.
- **Architecture alignment:** the checked-in application uses Express, Prisma, PostgreSQL, and a
  self-hosted Docker deployment. This differs from the product brief's Supabase and Netlify
  stack; it may be intentional, but should be confirmed.
- **Functional bugs:** no definite source-level functional bug was confirmed by static inspection.

## Verification limitations

No source code or dependency files were changed. Dependency status was checked against the
repository lockfile with `npm audit`; lint and test execution were blocked by missing local
packages. No production build or runtime integration test was performed.
