# AirWise AI

Environmental intelligence dashboard that helps people **understand local air quality**, **plan safer daily routines**, and **explore lower-emission choices** — with practical, non-medical guidance grounded in live AQI and weather data.

## Problem & product alignment

| Need                           | How AirWise addresses it                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| “What’s the air like near me?” | Live (and cached) readings from Open-Meteo, preset + geocoded cities, pollutant breakdown           |
| “What should I do today?”      | Rule-based + optional Gemini daily routine, commute planner, family/indoor guidance                 |
| “How can I reduce impact?”     | Green commute tips, impact simulator, community sustainability challenges                           |
| Trust & safety                 | Zod validation on APIs, prompt-injection screening, output sanitization, rate limits, demo fallback |
| Privacy                        | Guest mode with local profile; anonymous community counts via hashed tokens                         |

## Stack

- **Next.js 16** (App Router), React 19, TypeScript
- **Vitest** — unit tests + mocked integration for live air-quality composition
- **Playwright + axe-core** — smoke and WCAG 2.x A/AA scans
- **Upstash Redis / Vercel KV** — sliding-window rate limits and community aggregates
- **Vercel AI SDK** — Gemini 2.5 Flash for assistant and daily plan (rules fallback when unavailable)
- Optional **Firebase** for Google sign-in and cloud profile sync

## Requirements

- Node.js 22+
- [pnpm](https://pnpm.io/) 10+

## Setup

```bash
pnpm install
cp .env.example .env.local   # configure KV + optional Firebase / AI keys
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

See [`.env.example`](.env.example). **KV** is required in production for rate limiting and community totals; without it, AI routes still work locally but limits and shared counts are disabled.

On **Vercel**, link a KV/Redis store and enable [Vercel AI](https://vercel.com/docs/ai) for `google/gemini-2.5-flash`.

## Scripts

| Command             | Purpose                                      |
| ------------------- | -------------------------------------------- |
| `pnpm dev`          | Development server                           |
| `pnpm build`        | Production build                             |
| `pnpm start`        | Serve production build                       |
| `pnpm lint`         | ESLint (Next core-web-vitals)                |
| `pnpm typecheck`    | `tsc --noEmit`                               |
| `pnpm test`         | Vitest unit + integration tests              |
| `pnpm test:e2e`     | Playwright (build + `next start` by default) |
| `pnpm format:check` | Prettier                                     |

## API routes

| Route                       | Method   | Notes                                      |
| --------------------------- | -------- | ------------------------------------------ |
| `/api/air-quality`          | GET      | Validated lat/lon; cached upstream fetches |
| `/api/cities/search`        | GET      | Preset + Open-Meteo geocoding              |
| `/api/daily-routine`        | POST     | Gemini or rule fallback                    |
| `/api/assistant`            | POST     | Grounded Q&A with injection screening      |
| `/api/community/challenges` | GET/POST | Anonymous daily aggregates (KV)            |

All JSON APIs use Zod validation, body size limits, and optional IP-based rate limits when KV is configured.

## Security headers

Configured in [`next.config.mjs`](next.config.mjs): HSTS, `X-Content-Type-Options`, referrer policy, permissions policy, and **Content-Security-Policy-Report-Only** (tighten to enforce after monitoring).

## Deploy on Vercel

1. Import the repository.
2. Set environment variables from `.env.example`.
3. Attach **Vercel KV** (maps to `KV_REST_API_URL` / `KV_REST_API_TOKEN`).
4. Deploy — [`vercel.json`](vercel.json) sets install/build commands and API cache headers.

## Testing strategy

- **Unit**: calculations, sanitization, injection screening, routines, pollutants
- **Integration**: `loadLiveAirReading` with mocked `fetch`
- **E2E**: critical path render + skip link
- **a11y**: axe WCAG 2.x A/AA on the main dashboard (with onboarding dismissed via test seed)

## Limitations (known)

- Air quality is **indicative**, not medical advice; users should follow official alerts.
- Community totals require KV; without it, personal tracking still works device-locally.
- CSP is **report-only** until violations are reviewed.
- Firebase and Gemini features degrade gracefully when not configured.
- `images.unoptimized: true` avoids image optimizer coupling; uses static icons only.
- **WCAG color contrast**: axe still flags many mint/gray UI tokens after the typography pass (`0.75rem` minimum microcopy); Playwright gates on non–color-contrast rules. Baseline before fixes was **134** contrast nodes on desktop (axe 4.14).
- **`pnpm format:check`**: the repo has wide Prettier drift (~88 files); CI enforces format — run `pnpm format` before merging.

## License

Private (`package.json` → `"private": true`).
