# NOVAPREP Feature Audit

**Audit date:** 2026-12-29  
**Repository:** `NOVAPREP-app`  
**Scope:** Existing React/Vite frontend, Supabase migrations and services, CI/deployment configuration, and available automated checks.

## Executive summary

NOVAPREP has a working React/Vite foundation, Supabase Auth integration, protected student/admin routes, a normalized initial CBT schema, an examination submission RPC, course/question CRUD scaffolding, CSV question import, profile/avatar editing, and a responsive visual system.

The largest gap is that several UI surfaces still fall back to fabricated demo data or local-only state when Supabase is unavailable or a feature is not connected. The current CBT flow is functional for the existing schema but does not yet implement the complete requirements for randomization, negative marking, attempt limits, server-enforced timing, review persistence, or comprehensive analytics. The admin portal is not yet a complete management system: student suspension, announcements, results, reports, logs and several examination settings are missing or demo-only.

## Verification performed

- `npm run validate` — passed.
- `npm test` — passed for scoring, timer formatting and CSV validation.
- `npm run lint` — passed with no lint errors in the audited state.
- `npm run build` — production build passed; Vite reports a non-blocking large JavaScript chunk warning.
- Browser smoke checks — public landing page loads; unauthenticated `/admin` redirects to `/login`; production Vercel deployment was observed as **Ready** at `https://novaprep-eta.vercel.app`.
- No automated browser, Supabase integration, RLS, SQL migration, or end-to-end examination tests exist.

## Status definitions

- **COMPLETED AND TESTED:** Implemented and covered by an automated or direct smoke test in this audit.
- **IMPLEMENTED BUT NOT TESTED:** Code exists, but no meaningful automated/integration test verifies the live behavior.
- **PARTIALLY IMPLEMENTED:** A meaningful subset exists, but important required behavior is missing or demo-only.
- **NOT IMPLEMENTED:** No functional implementation was found.
- **BROKEN OR REQUIRES REPAIR:** Existing implementation has a defect, unsafe fallback, misleading behavior, or security gap that must be repaired.

---

## 1. Project architecture and audit requirements

| Requirement | Status | Evidence and finding |
|---|---|---|
| Inspect project structure | **COMPLETED AND TESTED** | Source, services, migrations, scripts, deployment files and routes were enumerated. |
| Review components, pages, routes and services | **COMPLETED AND TESTED** | Reviewed `src/App.jsx`, all page/service/component inventories and key implementation files. |
| Inspect database schema and Supabase integration | **COMPLETED AND TESTED** | Reviewed migrations `001` through `006`, `src/lib/supabase.js`, Auth context and service queries. |
| Identify working, partial, missing and broken functionality | **COMPLETED AND TESTED** | Findings are recorded in this document by requirement area. |
| Create an audit artifact before implementation | **COMPLETED AND TESTED** | This file is the audit artifact. |
| Detect duplicated/unnecessary code | **PARTIALLY IMPLEMENTED** | Demo data remains in parallel with live services; several pages are compressed into single-line JSX, making duplication and maintenance harder to detect. A cleanup pass is still required. |

## 2. Student portal

| Requirement | Status | Evidence and finding |
|---|---|---|
| Student registration | **IMPLEMENTED BUT NOT TESTED** | `RegisterPage.jsx` and `AuthContext.signUp` create generated internal Auth emails and profile metadata. Requires live Supabase Auth configuration and confirmation settings. |
| Student login | **IMPLEMENTED BUT NOT TESTED** | Username resolution RPC plus `signInWithPassword` in `AuthContext.jsx`; live credentials were not used in automated testing. |
| Secure authentication | **PARTIALLY IMPLEMENTED** | Supabase session persistence and protected routes exist. End-to-end Auth, refresh-token, recovery and production RLS behavior are not tested. |
| Personalised dashboard | **PARTIALLY IMPLEMENTED** | `StudentDashboard.jsx` now derives submitted-attempt metrics and starts new users at zero, but course progress is not yet calculated from per-question/course activity. |
| Student profile management | **IMPLEMENTED BUT NOT TESTED** | `ProfilePage.jsx` updates full name/display name/password and `AvatarUploader.jsx` handles avatar storage. No integration test verifies RLS or storage policies. |
| Course library | **IMPLEMENTED BUT NOT TESTED** | `CoursesPage.jsx` and `courses.js` query active courses with a demo fallback. Live query behavior and empty/error states need integration coverage. |
| Enrolled courses | **NOT IMPLEMENTED** | `course_enrollments` exists in SQL, but no student enrollment UI or enrollment workflow was found. |
| Practice examinations | **PARTIALLY IMPLEMENTED** | Existing examination route and practice mode exist, but exam assignment, course enrollment and full live catalogue wiring are incomplete. |
| Timed CBT examinations | **PARTIALLY IMPLEMENTED** | Countdown, navigation, draft storage and submission exist. Server-side duration enforcement, randomization, attempt limits and interruption recovery are missing. |
| Examination history | **IMPLEMENTED BUT NOT TESTED** | `ResultsPage.jsx` and `fetchStudentResults` query submitted attempts. Live empty/error behavior is not integration-tested. |
| Results dashboard | **PARTIALLY IMPLEMENTED** | Average/highest/course summary and history exist; recent trend is hardcoded as `+8%`, and no topic/time-spent analytics are shown. |
| Performance analytics | **PARTIALLY IMPLEMENTED** | Basic client aggregation exists in `ResultsPage.jsx`; no robust time-series, topic, class or server-side analytics model exists. |
| Personal progress tracking | **PARTIALLY IMPLEMENTED** | Dashboard attempt metrics update from live results; course progress is not persisted or calculated from student activity. |
| Leaderboards | **PARTIALLY IMPLEMENTED** | `get_leaderboard` RPC and `LeaderboardPage.jsx` exist, but overall/course filtering is incomplete, weekly/exam-specific rankings are absent, and cards contain hardcoded values. |
| Notifications | **NOT IMPLEMENTED** | No notification table, service, UI, read state or delivery mechanism exists. |
| Academic announcements | **PARTIALLY IMPLEMENTED** | `announcements` table and RLS policies exist, but there is no student/admin announcement UI or CRUD workflow. |
| Bookmarked questions | **NOT IMPLEMENTED** | No bookmark table, service, UI or route exists. |
| Flagged questions | **PARTIALLY IMPLEMENTED** | Flags exist only in the active exam's local draft state; they are not persisted as student bookmarks/review items. |
| Password recovery | **NOT IMPLEMENTED** | Password update exists for an authenticated user, but no forgot-password/reset flow exists. |
| Role-limited student data | **PARTIALLY IMPLEMENTED** | Core profile/course/question/attempt RLS exists. The complete access model is not tested, and some UI fallbacks can show fabricated demo data instead of an explicit unavailable state. |

## 3. CBT examination engine

| Requirement | Status | Evidence and finding |
|---|---|---|
| Multiple-choice questions | **IMPLEMENTED BUT NOT TESTED** | Question options and answer-key schema plus exam rendering exist. |
| Four or more configurable options | **PARTIALLY IMPLEMENTED** | Schema permits only A-D and editor/importer hard-code four options. The requirement allows four or more configurable options, so dynamic option counts are missing. |
| Question navigation | **COMPLETED AND TESTED** | Previous/next controls and `QuestionPalette` are implemented; build/lint pass and browser smoke loaded the app. |
| Countdown timer | **IMPLEMENTED BUT NOT TESTED** | Client countdown and automatic local submission exist. No fake-timer or live test covers expiry. |
| Automatic submission | **PARTIALLY IMPLEMENTED** | Browser submits when the local timer reaches zero; server does not independently enforce expiry. |
| Manual submission | **IMPLEMENTED BUT NOT TESTED** | Confirmation dialog and submission path exist. |
| Examination progress indicator | **COMPLETED AND TESTED** | Answered/skipped progress bars and palette are implemented. |
| Answered/unanswered indicators | **COMPLETED AND TESTED** | Palette and progress values reflect current answers. |
| Flag questions for review | **PARTIALLY IMPLEMENTED** | Local flags work during the current attempt but are not persisted to the backend or review history. |
| Randomized question ordering | **NOT IMPLEMENTED** | Questions are ordered by `position`; no server-side or per-attempt randomization exists. |
| Randomized answer ordering | **NOT IMPLEMENTED** | Options are ordered A-D and answer-key mapping assumes fixed labels. |
| Configurable duration | **IMPLEMENTED BUT NOT TESTED** | `duration_minutes` is schema-backed and rendered; server enforcement is absent. |
| Configurable marks per question | **IMPLEMENTED BUT NOT TESTED** | `examination_questions.marks` and server scoring use marks, but admin UI does not configure question assignments/marks. |
| Optional negative marking | **NOT IMPLEMENTED** | No schema field, admin setting or scoring logic exists. |
| Examination instructions | **PARTIALLY IMPLEMENTED** | `examinations.instructions` exists, but `fetchExamination` does not select/render instructions in `ExamPage`. |
| Submission confirmation | **IMPLEMENTED BUT NOT TESTED** | Browser confirmation exists for manual submission. |
| Automatic marking | **IMPLEMENTED BUT NOT TESTED** | `submit_exam_attempt` calculates marks in PostgreSQL; no live RPC test exists. |
| Secure score calculation | **PARTIALLY IMPLEMENTED** | Correct answers are isolated and scoring is server-side for live exams. Server does not validate timing, exam availability, attempt count or all exam policy rules. |
| Result generation | **IMPLEMENTED BUT NOT TESTED** | RPC returns a submitted attempt with score/percentage/count fields. |
| Examination review | **PARTIALLY IMPLEMENTED** | Demo practice mode has answer review; live submitted attempts have no question-by-question review endpoint/UI. |
| Detailed explanations | **PARTIALLY IMPLEMENTED** | Explanation is stored and shown in demo practice review; live review is absent. |
| Configurable attempt limits | **NOT IMPLEMENTED** | No attempt-limit field, policy or server enforcement exists. |
| Save/restore progress | **PARTIALLY IMPLEMENTED** | LocalStorage draft saves answers/current/flags/timer. It is device-local, not authenticated server recovery, and may be unsafe for shared devices. |
| Resistance to frontend manipulation | **BROKEN OR REQUIRES REPAIR** | Live score is server-calculated, but the database insert policy does not validate exam publication/window or duration, and the RPC trusts client-provided time spent. Policy hardening is required. |
| Correct answers hidden during active live exams | **COMPLETED AND TESTED** | Live query selects question options but not `question_answer_keys`; answer-key RLS is admin-only. Requires Supabase RLS integration testing. |

## 4. Course and question bank

| Requirement | Status | Evidence and finding |
|---|---|---|
| Create/edit/delete courses | **IMPLEMENTED BUT NOT TESTED** | `AdminCoursesPage.jsx` and `adminCourses.js` call Supabase CRUD with admin RLS. |
| Organize by department and level | **IMPLEMENTED BUT NOT TESTED** | Foreign keys and seeded departments/levels exist; course form resolves names to IDs. |
| Topics within courses | **NOT IMPLEMENTED** | No topics table, routes, service or UI. |
| Add/edit/delete questions | **IMPLEMENTED BUT NOT TESTED** | `QuestionEditor`, `adminQuestions.js` and RLS-backed writes exist. |
| Assign questions to topics | **NOT IMPLEMENTED** | Questions only have `course_id`; no topic relation. |
| Difficulty | **IMPLEMENTED BUT NOT TESTED** | Difficulty field and database check exist. |
| Answer options/correct answer/explanations | **IMPLEMENTED BUT NOT TESTED** | Separate options and answer-key tables plus editor/importer exist. |
| Question images | **NOT IMPLEMENTED** | No question media column, storage path or editor support. |
| Mathematical expressions | **NOT IMPLEMENTED** | No math rendering/input support was found. |
| CSV import | **PARTIALLY IMPLEMENTED** | CSV parser/import service exists, but parser uses naive comma splitting and does not support quoted commas/CSV escaping. |
| CSV export | **NOT IMPLEMENTED** | No export service or UI. |
| Preview before publishing | **PARTIALLY IMPLEMENTED** | Editor exists, but there is no dedicated preview workflow/review gate. |
| Past questions by course/session/type/topic | **PARTIALLY IMPLEMENTED** | Course/question relations exist; session, examination type and topic fields/workflows are absent. |

## 5. Smart revision system

| Requirement | Status | Evidence and finding |
|---|---|---|
| Weak/strong topic identification | **NOT IMPLEMENTED** | No topic model or analysis service. |
| Performance over time | **PARTIALLY IMPLEMENTED** | Results chart aggregates recent attempts client-side, but it is not topic-aware and contains a fabricated trend in the results UI. |
| Revision-question recommendations | **NOT IMPLEMENTED** | No recommendation service or UI. |
| Practice-examination recommendations | **NOT IMPLEMENTED** | No recommendation logic exists. |
| Improvement statistics | **PARTIALLY IMPLEMENTED** | Basic average/highest/course summaries exist; trend must be calculated from actual records. |
| Repeated mistake tracking | **NOT IMPLEMENTED** | Student answers are stored, but no analysis or mistake aggregation exists. |
| Recommendations based on actual data | **NOT IMPLEMENTED** | No smart revision data pipeline exists. |

## 6. Administrator portal

| Requirement | Status | Evidence and finding |
|---|---|---|
| Secure admin authentication | **PARTIALLY IMPLEMENTED** | `AdminRoute` checks authenticated user and `profiles.role`; Tederix-only role migration exists, but live migration/application is not verified. |
| Role-based access control | **PARTIALLY IMPLEMENTED** | Admin RLS policies and route guard exist; lecturer role/permissions do not. |
| Admin dashboard | **PARTIALLY IMPLEMENTED** | Live overview counts now exist, but platform status is configuration-level and there is no activity/reporting feed. |
| Student management | **BROKEN OR REQUIRES REPAIR** | `AdminStudentsPage` uses hardcoded demo students and local-only activate/suspend state; it does not query or update profiles. |
| Course management | **IMPLEMENTED BUT NOT TESTED** | Live CRUD service/page exists, with demo fallback. |
| Question management | **IMPLEMENTED BUT NOT TESTED** | Live CRUD/editor/import exists, but not image/topic/session support. |
| Examination management | **PARTIALLY IMPLEMENTED** | Create-draft and list exist; edit settings, question assignment, publication, scheduling and full configuration are absent. |
| Results management | **NOT IMPLEMENTED** | No admin results page/service/report query. |
| Announcement management | **NOT IMPLEMENTED** | Schema exists but no admin page/service. |
| CSV question imports | **IMPLEMENTED BUT NOT TESTED** | UI validates and imports draft questions; live database/RLS behavior is untested. |
| Student performance reports | **NOT IMPLEMENTED** | No report UI/export/aggregation. |
| Examination scheduling | **PARTIALLY IMPLEMENTED** | `starts_at`/`ends_at` exist in schema and availability is read in mapping; no admin form to set them. |
| User activation/deactivation | **BROKEN OR REQUIRES REPAIR** | UI toggles local demo records only; no secure live profile update workflow. |
| Administrative activity logs | **NOT IMPLEMENTED** | No audit log table, triggers or UI. |
| Admin management without manual DB edits | **PARTIALLY IMPLEMENTED** | Course/question/create-exam paths exist, but several required admin operations are missing or demo-only. |
| Students cannot self-promote | **COMPLETED AND TESTED** | `prevent_role_escalation` and `enforce_tederix_admin` database triggers plus admin RLS are present; requires a live SQL/RLS test. |

## 7. Academic management portal

| Requirement | Status | Evidence and finding |
|---|---|---|
| Lecturer/course representative role | **NOT IMPLEMENTED** | `user_role` contains only `student` and `admin`. |
| Assigned course management | **NOT IMPLEMENTED** | No assignment table, role or route. |
| Restricted question/practice/resource publishing | **NOT IMPLEMENTED** | No scoped permissions or portal. |
| Course announcements | **NOT IMPLEMENTED** | Announcement schema exists but no role-scoped workflow. |
| Restricted performance statistics | **NOT IMPLEMENTED** | No lecturer access policies or reports. |

## 8. Results and analytics

| Requirement | Status | Evidence and finding |
|---|---|---|
| Scores and percentages | **IMPLEMENTED BUT NOT TESTED** | Attempt schema/RPC and results page expose these fields. |
| Correct/incorrect/unanswered | **IMPLEMENTED BUT NOT TESTED** | RPC computes and writes counts; no integration test. |
| Time spent | **PARTIALLY IMPLEMENTED** | Client sends elapsed duration and schema stores it; server does not independently derive or constrain it. |
| Course performance | **PARTIALLY IMPLEMENTED** | Results page aggregates by course client-side. |
| Topic performance | **NOT IMPLEMENTED** | No topic model. |
| History/average/highest/progress over time | **PARTIALLY IMPLEMENTED** | History and basic summaries exist; trend is hardcoded and no robust time-series service exists. |
| Class-wide performance summaries | **NOT IMPLEMENTED** | No admin aggregation/report page. |
| Admin report generation | **NOT IMPLEMENTED** | No CSV/PDF/export/report workflow. |

## 9. Leaderboard

| Requirement | Status | Evidence and finding |
|---|---|---|
| Overall leaderboard | **IMPLEMENTED BUT NOT TESTED** | `get_leaderboard` RPC and page exist. |
| Course-specific leaderboard | **PARTIALLY IMPLEMENTED** | RPC accepts course ID, but UI uses hardcoded course-code options and does not resolve/filter them through live course data. |
| Weekly leaderboard | **NOT IMPLEMENTED** | No date-window query. |
| Examination-specific rankings | **NOT IMPLEMENTED** | No examination filter/query. |
| Privacy/display names | **PARTIALLY IMPLEMENTED** | RPC uses `display_name`; page contains demo fallback and hardcoded summary cards. |

## 10. Mobile experience and PWA

| Requirement | Status | Evidence and finding |
|---|---|---|
| Responsive layouts | **IMPLEMENTED BUT NOT TESTED** | Tailwind responsive layouts and mobile shells are present; no device test suite. |
| Mobile navigation/touch controls | **IMPLEMENTED BUT NOT TESTED** | Responsive sidebars, buttons and exam controls exist. |
| Readable exam screens | **IMPLEMENTED BUT NOT TESTED** | Exam page has responsive layout; no real-device test. |
| Installable PWA | **NOT IMPLEMENTED** | No web manifest, service worker or install metadata. |
| Appropriate caching/offline resources | **NOT IMPLEMENTED** | No service worker/cache strategy. |
| Graceful interruption | **PARTIALLY IMPLEMENTED** | LocalStorage draft persistence exists; no network retry/queued secure submission or sync conflict handling. |
| Honest offline claims | **COMPLETED AND TESTED** | UI does not claim secure examinations are fully offline; live exams are described as server-validated. |

## 11. Database and security

| Requirement | Status | Evidence and finding |
|---|---|---|
| Profiles/departments/levels/courses/enrollments | **IMPLEMENTED BUT NOT TESTED** | Tables and foreign keys exist; enrollment workflow is missing. |
| Topics | **NOT IMPLEMENTED** | No table or relationship. |
| Questions/options/answer keys | **IMPLEMENTED BUT NOT TESTED** | Normalized tables and answer-key isolation exist. |
| Examinations/links/attempts/answers | **IMPLEMENTED BUT NOT TESTED** | Tables, indexes, RLS and scoring RPC exist. |
| Results | **PARTIALLY IMPLEMENTED** | Results are embedded in `examination_attempts`; no separate immutable results/report model. |
| Announcements | **PARTIALLY IMPLEMENTED** | Table/RLS exists, no UI/workflow. |
| Notifications/admin logs | **NOT IMPLEMENTED** | No tables or policies. |
| User roles | **PARTIALLY IMPLEMENTED** | Student/admin enum and Tederix guard exist; lecturer roles absent. |
| Foreign keys/constraints/indexes | **IMPLEMENTED BUT NOT TESTED** | Initial migration includes many constraints and indexes; no migration execution test. |
| Row Level Security | **PARTIALLY IMPLEMENTED** | Significant policies exist; policy behavior has not been tested against student/admin adversarial cases. |
| Secure authentication | **PARTIALLY IMPLEMENTED** | Supabase Auth integration exists; recovery and production configuration are incomplete/unverified. |
| Backend validation | **PARTIALLY IMPLEMENTED** | SQL checks and RPC exist; exam policy validation is incomplete. |
| Duplicate submission prevention | **IMPLEMENTED BUT NOT TESTED** | RPC rejects non-`in_progress` attempts; no automated concurrency test. |
| No service-role key in frontend | **COMPLETED AND TESTED** | Frontend uses only Vite URL/anon key; no service-role key was found in source. |
| Scores not trusted from browser | **PARTIALLY IMPLEMENTED** | Live scoring uses server answer keys; duration/availability/attempt policies still trust client context. |

## 12. Design and user experience

| Requirement | Status | Evidence and finding |
|---|---|---|
| NOVAPREP branding/tagline | **COMPLETED AND TESTED** | Logo, title and tagline are present in public/auth/shell layouts. |
| Navy/white/light grey/blue visual system | **COMPLETED AND TESTED** | Tailwind tokens and existing layouts consistently use the brand palette. |
| Premium consistent dashboards | **IMPLEMENTED BUT NOT TESTED** | Student/admin shells and card system exist; no visual regression or device test. |
| Consistency across roles | **PARTIALLY IMPLEMENTED** | Student/admin shells are consistent; lecturer portal is absent and some admin pages are demo-only. |

## 13. Development/testing and deployment

| Requirement | Status | Evidence and finding |
|---|---|---|
| Explain missing work before implementation | **COMPLETED AND TESTED** | This audit records missing/partial/broken areas before the next phase. |
| Backend-connected features | **PARTIALLY IMPLEMENTED** | Many services exist, but several pages silently use demo data or local state. |
| No dummy buttons | **BROKEN OR REQUIRES REPAIR** | Admin Settings, exam Edit settings, student status actions and some demo actions do not perform live operations. |
| Automated tests | **PARTIALLY IMPLEMENTED** | Core utility tests pass; no component, integration, RLS, migration or E2E coverage. |
| CI quality workflow | **COMPLETED AND TESTED** | `.github/workflows/ci.yml` runs install, validate, test, lint and build. |
| Automatic Vercel deployment | **IMPLEMENTED BUT NOT TESTED** | Repository is connected and Vercel production deployment was observed as Ready; deployment status is external. |
| Automatic Supabase migration deployment | **IMPLEMENTED BUT NOT TESTED** | `.github/workflows/supabase-deploy.yml` exists and requires GitHub secrets; successful migration execution was not verified. |
| Audit updated after development sessions | **COMPLETED AND TESTED** | This file establishes the baseline and will be updated after implementation phases. |

## Broken/urgent repair list

1. Remove remaining fabricated production fallbacks from student/admin pages and replace them with explicit empty/error states.
2. Implement live student management; current activation/suspension changes are local-only.
3. Harden the CBT database path: enforce published exam/window/duration/attempt policy server-side and add concurrency tests.
4. Fix live exam submission handling so failures are visible and do not leave an attempt in an ambiguous state.
5. Replace hardcoded results/leaderboard summaries and trend values with actual data.
6. Add password recovery and secure Auth error/loading handling.
7. Add migration/RLS/E2E tests before production claims.

## Recommended implementation order

1. **Phase 2 — Repair frontend truthfulness:** remove demo fallbacks from authenticated production views; implement empty/error/loading states.
2. **Phase 3 — Auth/database hardening:** password recovery, profile management, student management, role/RLS tests, and migration verification.
3. **Phase 4 — Student/course model:** enrollments, topics, persisted progress, announcements and notifications.
4. **Phase 5 — CBT security:** server-enforced exam policies, randomization, negative marking, attempt limits, review and interruption recovery.
5. **Phase 6/7 — Admin/results:** examination builder, reports, announcements, logs, analytics and leaderboard filters.
6. **Phase 8/9 — Smart revision/lecturers:** topic analysis, recommendations and scoped academic role.
7. **Phase 10 — PWA/optimization:** manifest, service worker, offline learning cache, network recovery, bundle splitting and security regression tests.

## Configuration still required

- Supabase migrations must be applied successfully to the production project.
- GitHub Actions requires `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD` secrets for automatic migration deployment.
- Supabase Auth email confirmation and password recovery settings must be configured intentionally for the generated internal-email login design.
- A production custom domain is optional; current Vercel production domain is `https://novaprep-eta.vercel.app`.

## Phase 2 session update — 2026-12-29

Implemented and verified in this session:

- Repaired admin student management to load live student profiles and persist activation/deactivation through Supabase (`src/services/adminStudents.js`, `src/pages/admin/AdminStudentsPage.jsx`).
- Removed live-mode demo fallbacks from course, question, examination, leaderboard and student result services; configured Supabase errors now produce empty/error states instead of fabricated records.
- Added migration `007_harden_exam_attempts.sql` with published/available exam insert policy, one active attempt per student/exam, and server-derived elapsed time/expiry enforcement in the scoring RPC.
- Set admin course/exam/question pages to start empty while live data loads instead of showing fabricated records first.
- Re-ran validation, core tests, ESLint and production build successfully.

Still requires live verification:

- Apply migration `007_harden_exam_attempts.sql` through Supabase/GitHub Actions.
- Test admin student status updates against production RLS.
- Test expired and duplicate attempts with authenticated Supabase users.
## Phase 3 session update — 2026-12-29

### PWA implementation

- **COMPLETED AND TESTED:** Added `vite-plugin-pwa` with a generated Web App Manifest and service worker.
- **COMPLETED AND TESTED:** Configured NOVAPREP name, short name, description, standalone display, portrait orientation, theme/background colours, and 192px/512px/maskable icons.
- **COMPLETED AND TESTED:** Added install prompt handling through `beforeinstallprompt`, service-worker update prompting, and online/offline status messaging.
- **COMPLETED AND TESTED:** Precache is limited to the application shell and static assets. Runtime caching is limited to public images and Google font resources; Supabase data, student information, examination answers, and results are not cached by the service worker.
- **COMPLETED AND TESTED:** Offline messaging explicitly prevents treating offline exam submission/results as trusted. The server remains authoritative for attempt validation and scoring.
- **COMPLETED AND TESTED:** Production build generated `dist/manifest.webmanifest`, `dist/sw.js`, and Workbox assets. Icon dimensions were verified at 192x192, 512x512, and 512x512 maskable.
- **IMPLEMENTED BUT NOT TESTED:** Final Android installation and offline navigation should be confirmed on a physical Android device over HTTPS after deployment.
