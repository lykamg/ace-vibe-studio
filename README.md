# ACE Vibe Studio &mdash; HR Evaluation Studio

A Next.js (App Router) implementation of the **ACE HR Evaluation Tracker**: structured, evidence-based supervisor reviews on the **ACE Framework** (Aptitude / Character / Effectiveness) with the **GAINS** 1&ndash;5 scale, persisted to Airtable.

This codebase intentionally follows the IT Cascade 260225 Standards:

- All Airtable I/O is **server-to-server** (Server Actions). The PAT and Base ID never reach the browser.
- Mandatory **retry logic** with exponential backoff on every Airtable read/write.
- **Domain-locked** server actions (origin allow-list via `ALLOWED_ORIGINS`).
- All function names that touch Airtable start with `read…` / `create…` / `update…` / `delete…`.
- No file in `app/`, `components/`, or `lib/` exceeds 250 lines.
- Strict one-export-per-file convention; helpers live in `lib/` (not in component files).
- Compliance footer is rendered globally on every page.

---

## 1. Prerequisites

- Node.js ≥ 20
- An Airtable workspace with a base containing two tables (default names below):
  - **Evaluations** &mdash; the schema described in the TRD (12 single-select GAINS fields + `Next_Steps_Text`, `Evaluatee_Link`, `Supervisor_Link`).
  - **Evaluatees** &mdash; minimum fields: `Name`, `Role`. (Optional `Avatar URL`, `Last Evaluated At`.)

> Table names are configurable via env vars; see `.env.example`.

## 2. Setup

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env
# Then edit .env with your Airtable PAT and Base ID.

# 3. Develop
npm run dev
```

The app runs on `http://localhost:3000`.

## 3. Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `AIRTABLE_PAT` | yes | Personal Access Token, scoped to the base only. |
| `AIRTABLE_BASE_ID` | yes | The Airtable base ID (`appXXXXXXXX`). |
| `AIRTABLE_EVALUATIONS_TABLE` | no | Defaults to `Evaluations`. |
| `AIRTABLE_EVALUATEES_TABLE` | no | Defaults to `Evaluatees`. |
| `ALLOWED_ORIGINS` | no | Comma-separated allow-list for the domain-lock guard. Defaults include MedGrocer prod and `http://localhost:3000`. |

> **Never** commit `.env`. It is `.gitignored`.

## 4. Project structure

```
app/
  layout.tsx                 # Global shell + compliance footer (every page)
  page.tsx                   # Dashboard (evaluatee cards)
  evaluations/[evaluateeId]/page.tsx  # Workspace (checklist + form + history)
  actions/evaluations.ts     # Server Actions (submitEvaluation)
components/
  ace/                       # GainsBadge, ScoreSelector
  compliance/                # Global + inline compliance notices
  dashboard/                 # EvaluateeCard, empty state
  history/                   # HistoryStack accordion (vertical)
  layout/                    # AppHeader, AppFooter
  workspace/                 # Form context + AspectGrid + Submit bar
lib/
  ace/                       # Aspect & GAINS domain model + scoring helpers
  airtable/                  # client.ts, evaluatees.ts, evaluations.ts, mappers.ts
  domainLock.ts              # Origin allow-list guard
  env.ts                     # process.env reader (server-only)
  logger.ts                  # Structured JSON logger
  retry.ts                   # withRetry + RetryableError
```

## 5. Feature checklist

- [x] **ACE form** with 1&ndash;5 GAINS scale across all 12 aspects.
- [x] **Submit gating** &mdash; the button stays disabled until all 12 aspects are scored *and* `Next_Steps_Text` is non-empty (per TRD §IV).
- [x] **Vertical history stack** rendered chronologically below the current draft, each item expandable into a per-aspect GAINS view.
- [x] **Checklist logic** &mdash; the latest `Next_Steps_Text` is fetched from Airtable and rendered as a checkable list at the start of the session.
- [x] **Compliance footer** rendered on every page: *"IMPORTANT: Please check the evaluations generated and edit as applicable."*
- [x] **Domain-locked** Server Actions (`assertAllowedOrigin`).
- [x] **Retry + structured error logging** on every Airtable call.

## 6. Security notes

- The Airtable PAT is loaded via `lib/env.ts` which is `import "server-only"` &mdash; it cannot be referenced from a Client Component.
- All mutations go through `submitEvaluation`, which (a) validates input, (b) checks the request origin against `ALLOWED_ORIGINS`, and (c) calls the Airtable client with retry.
- No `unsafe-inline` is used. No third-party API call is made directly from the browser.

## 7. Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint via `next lint` |
| `npm run typecheck` | TypeScript no-emit check |

---

> **IMPORTANT: Please check the evaluations generated and edit as applicable.**
