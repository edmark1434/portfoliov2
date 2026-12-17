# Portfolio v2 — Reconstruction & Admin Auth Goal

Reconstruct the public portfolio into a single-viewport, sidebar-driven bento dashboard inspired by the attached reference layout (`portfolio.brewedops.cloud`), preserving full drill-down access for hiring managers while securing the Admin CRM with database-backed authentication, middleware, and a dedicated login page.

## Milestone 1: Persistent Sidebar App Shell & Theme System
- [x] Replace top header and bottom footer on public routes with a persistent left sidebar app-shell (`PortfolioSidebarShell`)
- [x] Display avatar, verified identity badge, handle, and location in the sidebar header
- [x] Add circular social link icon row alongside an inline light/dark theme toggle button
- [x] Add primary icon navigation (`Home`, `Projects`, `Labs & Systems`, `Experience`, `Skills`, `Certificates`, `Articles`, `About`, `Contact`) with active indicators
- [x] Add a responsive mobile top bar and slide-over navigation drawer with backdrop and Escape-key support
- [x] Add a subpage context bar (`← Back to Overview`) on detail/section routes
- [x] Configure `Plus Jakarta Sans` + `JetBrains Mono` typography and high-contrast Light (default) / Dark theme tokens in `index.html` and `src/styles/bento-shell.css`

## Milestone 2: Single-Viewport Bento Landing Page (`/`)
- [x] Build compact top hero header row with punchy headline, 1-line subtitle, and `Contact / Hire Me` + `Download CV` CTAs
- [x] Integrate `Daily Drivers · Tools I work with` compact tech stack strip using `TechLogoLoop` (`variant="bento"`)
- [x] Construct asymmetric desktop bento grid fitting cleanly within a single viewport without complex scrolling:
  - [x] Tall left Identity Showcase card (availability status, framed portrait, verified badge, name, role, bio snippet, About/Resume actions)
  - [x] Wide Projects Showcase card (project count, clickable top project items, and featured project browser-frame preview)
  - [x] Labs & Systems card with clickable interactive lab pills
  - [x] Core Focus & Skills card with skill chips and role badge
  - [x] Experience & Education numbered list card (`01`–`04`)
  - [x] Certificates & Credentials card with instant modal preview via `CertificateDetailModal`

## Milestone 3: Drill-Down Section & Detail Experience
- [x] Keep all existing routes (`/projects`, `/projects/:slug`, `/labs`, `/labs/:slug`, `/experience`, `/skills`, `/certificates`, `/blog`, `/blog/:slug`, `/about`, `/contact`) accessible via clicking any bento card or sidebar link
- [x] Normalize `.swiss-grid` spacing inside `.portfolio-shell-main` so detail pages sit cleanly inside the sidebar shell

## Milestone 4: Backend Admin Authentication & Middleware
- [x] Harden `server/utils/http.mjs` with security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), per-response extra headers, removed wildcard CORS, and `getClientIp(req)`
- [x] Create `server/utils/auth.mjs` (`scrypt` + `timingSafeEqual` password verification, dummy password verification, password policy validation, SHA-256 session token hashing, `HttpOnly; SameSite=Strict` cookies, same-origin CSRF check, login rate limiter)
- [x] Create `server/models/auth.model.mjs` for `admin_users`, `admin_sessions`, and `audit_logs` parameterized queries
- [x] Create `server/middleware/auth.middleware.mjs` (`resolveAdminSession` + `requireAdminAuth`)
- [x] Create `server/controllers/auth.controller.mjs` (`loginHandler`, `sessionHandler`, `logoutHandler`, `changePasswordHandler`, `revokeOtherSessionsHandler`, `securityOverviewHandler`)
- [x] Wire route-level `{ auth: 'admin' }` middleware across all `/api/admin/*` and mutating CMS endpoints in `server/routes/index.mjs` and `server/app.mjs`
- [x] Add `server/scripts/set-admin-password.mjs` and `npm run admin:set-password` helper script

## Milestone 5: Frontend Secure Login Page, Route Guard & Security Console
- [x] Include `credentials: 'same-origin'` in `src/lib/api.ts`
- [x] Create `src/context/admin-auth.tsx` (`AdminAuthProvider`) for session verification, login, and logout (clearing cached admin localStorage on sign-out)
- [x] Create `src/components/admin/admin-auth-guard.tsx` (`AdminAuthGuard`) to block unauthenticated access to `/admin/*`
- [x] Create `src/pages/admin/AdminLoginPage.tsx` (`/admin/login`) with accessible form, password visibility toggle, remember-me option, safe redirect sanitization, and error/rate-limit alerts
- [x] Wire `AdminAuthProvider`, `AdminAuthGuard`, `AdminStoreProvider` (`onUnauthorized`), real `AdminLayout` logout, and live `AdminSecurityPage` session/password/audit controls

## Milestone 6: Automated Tests, Build & Visual Verification
- [x] Create `server/tests/auth.test.mjs` covering password hashing, cookie serialization, rate limiting, same-origin checks, and route authorization coverage
- [x] Run `node --test server/tests/*.test.mjs` and verify all 17 tests pass
- [x] Run `npm run build` (`tsc --noEmit && vite build`) and `npm run lint` cleanly
- [x] Update `GOAL.md` checkboxes to completed state

## Milestone 7: Swiss Editorial Theme Alignment, Cloudflare Turnstile Auth & Enhanced Loading UI
- [x] Restore original Swiss Editorial Monochrome + Warm Tan (`#B38B6D`) theme tokens, `0px` edges, `2px` top card rules, Helvetica Neue + `JetBrains Mono` typography, and Dark default in `index.html`, `src/styles/bento-shell.css`, and `src/components/home/tech-logo-loop.tsx`
- [x] Add Cloudflare Turnstile bot verification (`server/utils/turnstile.mjs`, `server/config/env.mjs`, `.env.example`, `server/controllers/auth.controller.mjs`) strictly to Admin Authentication (`POST /api/admin/auth/login` + `GET /api/admin/auth/session`)
- [x] Create `TurnstileWidget` (`src/components/admin/turnstile-widget.tsx`) and wire it into `AdminAuthProvider`, `AdminLoginPage`, and `AdminSecurityPage` with single-use token reset handling
- [x] Redesign `PortfolioLoadingGate` (`src/components/layout/portfolio-loading-screen.tsx`) with Swiss corner registration markers, SVG border trace, asymptotic `00%–100%` progress meter, and smooth upward curtain reveal
- [x] Add Turnstile siteverify unit tests to `server/tests/auth.test.mjs` and verify `node --test server/tests/*.test.mjs` (19 passed), `npm run build`, and `npm run lint`

## Milestone 8: Strict DB-Only Admin Credentials & Zero Bypass Hardening
- [x] Delete `server/scripts/set-admin-password.mjs` and remove `admin:set-password` from `package.json`
- [x] Remove `SEED_ADMIN_PASSWORD` from `server/config/env.mjs`, `.env.example`, and `server/.env.example`
- [x] Strip `admin_users`, `admin_sessions`, and `LOGIN` audit inserts from `server/seed.mjs` (using `NULL` for nullable author/updater references)
- [x] Remove `ADMIN_API_TOKEN` bypass from `server/middleware/auth.middleware.mjs`, `server/controllers/certificates.controller.mjs`, and `server/controllers/media.controller.mjs`
- [x] Add `isPgCryptHash` + `verifyPgCryptPassword` (`pgcrypto` `crypt()`) support alongside `scrypt:` hashes while rejecting plaintext or unrecognized formats
- [x] Remove username placeholder hint from `src/pages/admin/AdminLoginPage.tsx`
- [x] Add static & runtime guard tests in `server/tests/auth.test.mjs` and verify 22/22 tests, `npm run build`, and `npm run lint` pass

## Milestone 9: Soft Claymorphism Studio UI Renovation
- [x] Configure `Plus Jakarta Sans` + `JetBrains Mono` typography and Daylight Clay (`#EDF2FF`) light-mode default with dark-clay toggle in `index.html`
- [x] Add semantic color-coded clay icon tile modifiers (`--projects`, `--labs`, `--skills`, `--experience`, `--credentials`) in `src/pages/HomePage.tsx`
- [x] Sync `TechLogoLoop` (`variant="bento"`) fade colors and `<ShapeGrid />` backdrop lines/hover accents (`#4A6CF2` / `#5C7CFA`) in `src/components/home/tech-logo-loop.tsx` and `src/components/layout/loader-shape-grid-backdrop.tsx`
- [x] Implement full Soft Claymorphism Studio theme (`--clay-*` Light + Dark tokens, detached floating sidebar, 22px matte-clay bento cards, 3D cobalt CTAs, mint status/verified pills, harmonized subpages, loaders, and `/admin/login`) in `src/styles/bento-shell.css`
- [x] Verify `npm run build`, `npm run lint`, and `node --test server/tests/*.test.mjs` (24/24) pass
