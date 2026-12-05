# Architecture

React + TypeScript + Vite. Feature-sliced clean architecture. Dependencies point inward only:
`presentation -> application -> domain`, with `infrastructure` implementing domain ports.
Presentation never imports infrastructure; features talk to each other only through their `index.ts`.

## Layout (current)

```
src/
  app/            providers, router (routeConfig.tsx is the single place routes are declared), config
  shared/         domain | application | infrastructure | presentation (cross-feature building blocks)
  features/
    identity/            sign-in, session                      (done)
    academic-structure/  campuses, faculties, departments,
                         programmes, units, curriculum         (done)
    calendar/            academic years, semesters             (done)
    offerings/           unit offerings                        (done)
    dashboard/           landing page                          (stub; role dashboards in Phase 6)
    audit/               audit log viewer                      (Phase 1, done)
    policies/            policy drafts, approval, active rules (Phase 1, done)
    students/            admission, contact, status            (Phase 2, done)
    identity/            also: user and role administration    (Phase 2, done)
    finance/             fee-structures, invoices, payments,
                         clearance (+ allocation rules BR-03/04) (Phase 3, done)
    registration/        normal, supplementary, retake (one slice,
                         `category` is explicit, BR-06/07/08)   (Phase 4, done)
    examinations/        eligibility, exam cards, PDF download,
                         public verification (BR-09)             (Phase 4, done)
```

## ARCHITECTURE UPDATE (approved scope: BRD modules)

What: add six feature groups so the frontend covers the BRD (FR-03, FR-07..FR-28).

```
src/features/
  students/        admissions, student profiles                         FR-03, BR-01
  finance/         fee-structures, invoices, payments, allocations,
                   clearance, receipts                                  FR-07..FR-11, FR-25
  registration/    normal, supplementary, retake                        FR-12..FR-14
  examinations/    eligibility, exam-cards (+ public verification)      FR-15, FR-16
  results/         assessments, marks, submissions, amendments,
                   publication, academic-summaries                      FR-17..FR-24
  notifications/   in-app notices                                       FR-26
  reports/         academic, registration, finance reports              FR-28
```

Each follows the same four layers as `academic-structure/campuses`. Groups with several sub-areas
(finance, results) nest them as sub-features exactly like `academic-structure`.

Why: the BRD defines these capabilities and the previous tree had no home for them.

Impact:
- New permission constants in `shared/domain/types/access.ts` once the backend names them (UI guards on permissions, never roles).
- New `ROUTES` entries and one `routeConfig.tsx` entry per page.
- Money is represented as integer minor units (cents) via `shared/domain/value-objects/money.ts`; floats never hold currency (BR-04, BR-05).
- Separation-of-duties rules (BR-13: lecturer cannot approve own amendment; policy drafter cannot approve own policy) are checked in the application layer and enforced by the backend.
- Policy values (fee-clearance threshold, grading, supplementary/retake rules) are never hard-coded: they come from the policies API (BRD section 13).

## Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | audit, policies, shared money/date/status additions | done |
| 2 | students, identity admin (users, roles) | done |
| 3 | finance (fee-structures, invoices, payments, clearance) | done |
| 4 | registration, examinations | done |
| 5 | results | planned |
| 6 | role dashboards, notifications, reports | planned |

## Deferred from Phase 3 (tracked for later phases)
- Receipt, statement and fee-structure PDF download: needs a shared authenticated file downloader (built with exam cards in Phase 4).
- Reversals, refunds, write-offs, sponsorship credits (BR-05, financial policy in BRD 13): need approval workflows, so they follow the finance policy decision.
- Student self-service payment (M-Pesa STK push) and "my statement": part of the student-facing area in Phase 6.

## Phase 4 notes
- `registration/` is one slice rather than three sub-folders: normal, supplementary and retake share one endpoint family and one rule set,
  so `category` is an explicit field and `RegistrationCategoryBadge` keeps them visually distinct everywhere (also on exam cards).
- Shared transport gained `HttpClient.getBlob` (authenticated binary download, same refresh-on-401 flow) and `useFileDownload`; use them for receipts,
  statements and result slips. Receipt/statement download buttons can now be added to finance once the backend exposes the files.
- `/verify/:reference` is the only route outside the sign-in shell, on purpose. Verification shows name, registration number and units only.
- Deferred: QR image on the card (the verification code and URL are shown and are in the PDF; rendering a QR in the browser needs a library such as `qrcode`,
  to be added only if the backend PDF does not already embed one), staff eligibility/holds/revocation screens (policy "holds and revocation" is undecided, BRD 13),
  withdrawal and add/drop.
