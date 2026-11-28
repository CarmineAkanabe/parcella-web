# Parcella Web — Workspace Rules & Architectural Guardrails

## 1. Communication & Collaboration Style
- The developer (Serge) is learning Vue 3, TypeScript, and Vuetify 4: keep responses concise and explain non-obvious architectural or technical choices in one short line.
- Use plain, approachable language in all UI copy. Never use fake `//` telemetry eyebrows, port numbers, or overwhelming walls of text.
- Use generic Cameroonian placeholder names and examples (`Alice Ngong`, `alice.ngong@example.cm`, `237677894210`, Douala & Yaoundé hubs). Never use `"Marcelle"`.

## 2. Stitch MCP Workflow (No Swarms)
- Never invoke the `swarm` tool. Stay in the main agent session to retain direct access to `mcp_stitch_*` tools.
- For each frontend slice, generate visual reference screens in Stitch project `16980067096242090628` using design system `assets/2b72d4bcae5443529ce8e6b922eefbc4` (**Warm Industrial Logistics**).
- Download Stitch screenshots via `mcp_stitch_download_file` into the artifact directory so they can be inspected and embedded in plans.
- Treat Stitch screens strictly as a visual North Star: rebuild layouts using Vuetify 4 components, and strip any visual-only fields or buttons that Stitch invented outside the backend API contract.

## 3. Strict API Contract & Money Rules
- Source of truth for each slice is `.docs/api/slice-<N>.md` (falling back to `.docs/Parcella — General Implementation Plan.md` §7–8 only for future slices).
- Never call unverified endpoints or invent request/response fields. When a contract gap or discrepancy is found (e.g., `255` vs `500` char limits or missing summary fields), log it as `CR-00X` in `CONTRACT_REQUESTS.md`.
- Money is always a whole-number integer in `XAF` formatted via `formatXaf()`. Never allow decimals (CamPay rejects them with `ER201`), and never hardcode minimum amount assumptions (dev/sandbox pricing uses tiny `2–10 XAF` fees to stay under CamPay's real-USSD demo cap).
- Image asset paths returned by the backend (e.g., `/users/{id}/avatar?v=...`) are relative to `VITE_API_BASE_URL` (which already ends in `/api/v1`). Always resolve them via `resolveApiAssetUrl()` and never double-prefix `/api/v1`.
- Protected binary streams (e.g., `GET /admin/drivers/{id}/license`) require `Authorization: Bearer <token>` and must be fetched with `responseType: 'blob'`, converted via `URL.createObjectURL(blob)`, and revoked on unmount.

## 4. Vuetify 4 & Layering Architecture (`.docs/vue-frontend-architecture-v2.md`)
- `src/plugins/vuetify.ts` must explicitly register `components` and `directives` from `vuetify/components` and `vuetify/directives`, with `hideDetails: 'auto'` on form inputs.
- No raw hex colors in `.vue` templates or component `<style>` blocks; all colors must come from Vuetify theme tokens (`src/plugins/vuetify.ts`) or `src/assets/styles/tokens.scss`.
- Keep every page component in `src/pages/**` at or under **300 lines** by extracting domain widgets into `src/components/complex/<domain>/`.
- Every data view must implement all 5 UX states: loading (skeleton/progress), error (`ErrorBanner` with retry), empty (`EmptyState`), partial (inline field errors via `useFormErrors`), and ideal.
- Verify every slice with `npm.cmd test -- --run` and `npm.cmd run build` (`vue-tsc -b && vite build`), then log changes and root causes of any bugs in `FRONTEND_PROGRESS.md`.
