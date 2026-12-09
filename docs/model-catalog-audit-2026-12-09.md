# Model Catalog Audit — 2026-12-09 (Pixel Minion)

**Baseline:** v1.5.0 (2026-11-20, catalog refresh `3132d09`). **Scope:** `OPENROUTER_IMAGE_MODELS` (56 → 58), the Conversation route set in `ImageGenerationModes.ts` (10 → 10), and `OPENROUTER_SVG_MODELS` (15 → 16). Previous audit: [model-catalog-audit-2026-11-07.md](model-catalog-audit-2026-11-07.md).

All figures come from public OpenRouter feeds read on 2026-12-09, plus the zero-spend chat routing probe used since 2026-11-07 (a chat request asking for `audio` output, which OpenRouter refuses before routing or generating anything). **No paid call was made and no generation ran.**

---

## 0. Urgent findings

| # | Severity | Finding | Action taken |
|---|---|---|---|
| U1 | 🔴 | **Five catalog ids are delisted.** `openai/gpt-image-1`, `openai/gpt-image-1-mini` and `openai/gpt-5-image-mini` answer "no longer available on OpenRouter: no provider serves this model anymore". `microsoft/mai-image-2.5` and `-2.5-pro` answer "deprecated by Microsoft on Nov 27, 2026. Use microsoft/mai-image-2.6 (GA) or microsoft/mai-image-2.7 (public preview)". All five have 0 endpoints and are gone from `/images/models`. v1.5.0 users who picked one get a provider 404. | Removed from the catalog; added to `RETIRED_MODELS`, so saved settings migrate on read (§1c). |
| U2 | 🔴 | **GPT-5 Image Mini was in the Conversation set.** Since it was delisted, the GPT conversational set is down to GPT-5 Image and GPT-5.4 Image 2. | Removed from `GPT_CHAT_MODELS`. A restored Conversation thread on it can no longer continue; the host refuses it, as for any id that isn't verified. |
| U3 | 🟠 | **GPT-5 Image expires on 2026-12-11** (`expiration_date` in the chat feed, already shown as a "retiring" badge). After that date it will probably be delisted like GPT-5 Image Mini, leaving GPT-5.4 Image 2 as the only GPT Conversation model. | **Retired early** on request: it still served (1 endpoint, chat-routable) when v1.6.0 shipped, so it went into `RETIRED_MODELS` with a new `'expiring'` reason → `openai/gpt-5.4-image-2`. GPT-5.4 Image 2 is now the only GPT Conversation model. |
| U4 | 🟠 | **Gemini 4 Argon's standard price doubled**: $2/$10 → **$4/$20** per 1M on both standard endpoints (google-ai-studio and vertex/global). Flex is now $2/$10. The picker understated Argon's cost by half. | Price fixed. The narrative's "lower output rate than Gemini 3.1 Pro" claim is no longer true and was dropped. |

---

## 1. Image catalog

### 1a. Drift in existing rows (endpoint records vs the 2026-11-12 fixture)

**No price changed on any surviving row.** Capabilities widened on 23 image rows (and the two Recraft vector rows on the SVG tab); every catalog value now matches the 2026-12-09 fixture, which a test enforces.

| Row(s) | Change |
|---|---|
| GPT Image 2, 2.5 Sunburst/Flare, 2.6 Sunburst/Flare | Aspect ratios 9 → 15 (`+4:5 5:4 2:1 1:2 3:1 1:3`) |
| GPT-5.4 Image 2 | Aspect ratios `+4:5 5:4` |
| Recraft V3, V4, V4 Pro, V4.1, V4.1 Pro, V4.1 Utility, V4.1 Utility Pro, V4.1 Flash | Aspect ratios 6 → 12 (`+2:1 1:2 3:2 2:3 5:4 4:5`), the Styles list. The two lists are merged into one. |
| Recraft V4.1 / V4.1 Pro Vector (SVG tab) | Same widening on the Image API. Informational only: the vector client still sends no ratio ("1:1 only", roadmap P5b). |
| Krea 2 Large / Medium / Medium Turbo | `+3:4 2.35:1` (K3 Edit unchanged, so it gets its own list) |
| FLUX.2 Pro | `+4:5` (Klein, Flex and Max unchanged) |
| Grok Imagine Image 2.0 | References 3 → **5**; `+21:9 5:2` |
| Qwen Image 2.1 Turbo | References 4 → **10**; `+21:9 9:21` |
| Seedream 5.0 Flash, 5.0 Pro | Resolution `+1.5K` |
| Gemini 3 Pro Image | vertex/global now lists 4K too, so 4K is in the intersection. The test's documented union exception is gone (audit O4 closed). |
| Nano Banana 2.1 | Second endpoint (vertex/global); same price |
| Gemini 3.1 Flash Image | vertex/us endpoint gone; capabilities unchanged |
| FLUX.2 Klein 4B | New AkashML endpoint billed $0.014/image + $0.001/MP, a different pricing shape. The catalog keeps BFL's $0.014/MP; the fixture test pins that row's price to BFL's endpoint (documented exception). |

New `AspectRatio` values: `1:3 3:1 5:2 2.35:1`. New `ImageResolution` tiers: `2.5K 3.5K` (FLUX 3.1). Every consumer renders these generically; no UI change was needed.

### 1b. Added (7)

| Model | Route | Price (OpenRouter) | Notes |
|---|---|---|---|
| `google/gemini-nano-banana-3` ⭐ | **Conversation + Single Shot** | $30/1M output image tokens (same as 2.1), $1.5/1M prompt | Released 2026-12-08, presented as 2.1's successor. Chat-routable (probe) with image in/out on both chat endpoints. Same capability record as 2.1 (0–14 refs, 14 ratios, 1K/2K/4K). Not benchmarked yet, so no per-image estimate. Takes 2.1's ⭐; **default unchanged** (O1). |
| `black-forest-labs/flux-3-1-image` | Single Shot | $0.0075 (1K low) … $0.14 (4K high) per image | Six tiers (1K, 1.5K, 2K, 2.5K, 3.5K, 4K), 0–10 refs. Pixel sends no `quality`, so the provider default applies; the label shows the lowest rate and says so (O2). |
| `microsoft/mai-image-2.7` | Single Shot | $8 / $34 per 1M image tokens (in/out), text $5 | The precision tier beside 2.7 Flash; Microsoft calls it public preview. |
| `recraft/recraft-v4.1-flash-v2` | Single Shot | $0.007/image | Update of V4.1 Flash; text-only like V1 (no uploader, no follow-up). V1 stays listed. |
| `meta/muse-image` | Single Shot | $0.01/image | **Has a route for the first time**: one Meta Image API endpoint (0–10 refs, 27 ratios). The chat probe still rejects it, so no Conversation. Replaces the test that kept Muse out. |
| `minimax/minimax-h3-image` | Single Shot | $1.5 / $3.8 per 1M image tokens, text $2.3 | Listed since 11-10 and deferred on 11-12. 0–16 refs, 24 ratios, 1K–4K. Tokens per image are undocumented, so no per-image estimate. |
| `minimax/minimax-h3-image-highspeed` | Single Shot | $3 / $7.6 per 1M image tokens | Faster H3, same limits. |

### 1c. Removed → migration (`RETIRED_MODELS`, reason `delisted`)

| Retired id | Replacement | Why that one |
|---|---|---|
| `openai/gpt-image-1` | `openai/gpt-image-2` | Direct successor |
| `openai/gpt-image-1-mini` | `openai/gpt-image-2.6-flare` | No Mini tier remains; Flare is OpenAI's speed tier. **Costs more** ($8/$30 vs $2.5/$8 per 1M). |
| `openai/gpt-5-image-mini` | `openai/gpt-5.4-image-2` | Keeps Conversation; cheaper per token than GPT-5 Image, which retires on 12-11 |
| `openai/gpt-5-image` (reason `expiring`) | `openai/gpt-5.4-image-2` | Retired two days before its 12-11 expiry (U3); keeps Conversation |
| `microsoft/mai-image-2.5` | `microsoft/mai-image-2.6` | Microsoft's named GA replacement |
| `microsoft/mai-image-2.5-pro` | `microsoft/mai-image-2.6` | Same |

`SettingsHandler` already applies `RETIRED_MODELS` on read and clears the value when the replacement equals the scope's fallback. The live-contract replay (`openrouter-image-live-2026-11-12.json`, recorded on GPT Image 1 Mini and GPT-5 Image Mini) now replays the same wire shapes through GPT Image 2 and GPT-5.4 Image 2, with only `model` swapped.

### 1d. Considered, not added

| Model | Why not |
|---|---|
| `qwen/qwen-image-2.1-pro` ($0.046) | Same verdict as 11-07: Qwen Image 3 Pro is cheaper at 1K and scores higher. |
| `tencent/hy-image-v3.5-preview` | Preview; token count per image undocumented. |
| `tencent/hy-world-2.1-panorama` | 360° equirectangular only; no ratio or reference controls. |
| `recraft/recraft-v2` | Legacy generation newly listed; V4.x covers it. |
| `recraft/recraft-v4-vector`, `-v4-pro-vector`, `-v4-styles(-pro)-vector` | Unchanged since 11-07 (V4.1 supersedes V4; Styles need raster style references the SVG tab can't send). |

---

## 2. SVG catalog

### 2a. Evidence: Design Arena's SVG leaderboard is now in OpenRouter's feed

`GET /api/v1/models` carries a `benchmarks.design_arena` block. Its `svg` category answers the 11-07 open question O7 ("no SVG-quality benchmark") for most of the list:

| Rank | Model | Elo | Win % | $/1M in/out | In Pixel |
|---|---|---|---|---|---|
| 1 | **google/gemini-4-carbon** | 1467 | 70.6 | 4 / 20 | **added** |
| 2 | openai/gpt-6.1-sol | 1411 | 61.4 | 2 / 10 | ✓ |
| 3 | google/gemini-4-argon | 1399 | 61.6 | 4 / 20 | ✓ |
| 4 | anthropic/claude-opus-5.5 | 1367 | 54.2 | 4 / 20 | ✓ ⭐ |
| 5 | moonshotai/kimi-k3.1-pro | 1366 | 60.2 | 0.25–4.6 / 7–23 (35 endpoints) | no (O4) |
| 12 | anthropic/claude-sonnet-5.5 | 1336 | 53.3 | 2 / 10 | ✓ |
| 13 | google/gemini-3.8-flash | 1336 | 53.8 | 0.75 / 3.75 | ✓ |

Not ranked yet (too new): GPT-6.2 Astra/Sol, Claude Fable 5.2, Gemini 4 Neon, Gemini 4 Hydrogen.

### 2b. Changes

- **Added `google/gemini-4-carbon` ⭐** (2026-11-10, $4/$20, mandatory reasoning, default `medium`, image input). First on the SVG board by 56 Elo. Its google-ai-studio endpoint caps output at **32,768 tokens**, now the smallest cap among curated code models. `SVG_MAX_OUTPUT_TOKENS` (32,000) still fits; the `SVGOrchestrator` comment and CLAUDE.md now name this cap. Vertex/global's standard endpoint reported `status: -2` on 12-09; AI Studio was healthy.
- **Fixed Gemini 4 Argon** to $4/$20 (U4).
- Every other code row matches its standard endpoint price, reasoning metadata and image input. No code model is delisted or expiring.

### 2c. Considered, not added

| Model | Why not |
|---|---|
| Kimi K3.1 Pro (#5) | Default reasoning effort `max` (cost risk at a $8+/1M output rate), and 35 endpoints across mixed quantizations and prices. Revisit if a stable first-party price is wanted (O4). |
| Gemini 4 Hydrogen ($1.5/$7.5) | Unranked; Gemini 3.8 Flash already fills the budget Google slot at half the price. |
| Claude Mythos 5.2 / 5.1 | The same model as Fable 5.2 / 5.1, offered only to organizations Anthropic has verified. |
| GPT-6.2 Sol Pro / Astra Pro | Same model with `reasoning.mode: pro`; OpenRouter warns it "spends far more". |
| MiniMax M4, GLM 5.4, Qwen4 Max | Unranked on SVG. M4 and GLM 5.4 default to `max` effort. |

---

## 3. Defaults (unchanged)

- Image: `google/gemini-3.1-flash-image` (Nano Banana 2, $60/1M output, ≈ $0.067 @ 1K). Nano Banana 3 has half the output-token rate. Whether it should become the default is O1.
- SVG: `recraft/recraft-v4.1-pro-vector`. Unchanged; no new native-vector model.
- `package.json` setting descriptions now name Nano Banana 3 and the current ⭐ code models.

---

## 4. Open questions

| # | Question | How to settle |
|---|---|---|
| O1 | Make Nano Banana 3 the default image model? It succeeds 2.1, costs half Nano Banana 2's output-token rate, and is in Conversation. It is also one day old and unmeasured. | One keyed 1K call for `usage.cost`, or wait for OpenRouter's benchmark median. |
| O2 | What `quality` does FLUX 3.1 use when the request omits it (low or high is a 2× price difference)? | One keyed call, compared with `usage.cost`. |
| O3 | Will GPT-5 Image be delisted on 12-11? (U3) | Moot: retired early in v1.6.0. |
| O4 | Add Kimi K3.1 Pro with a pinned effort? | Owner call; needs a per-model `reasoning.effort` override, which the SVG client doesn't have today. |
| O5 | Do Recraft V4.1 Vector's widened ratios work over chat? They'd lift the "1:1 only" label. | Roadmap P5b (vector over the Image API). |

---

## Refresh procedure (used for this audit)

1. `GET /api/v1/images/models`; for every id there and every catalog id, `GET /api/v1/images/models/<id>/endpoints`. Intersect each capability across endpoints and keep per-endpoint pricing. Ids answering 404 go under `delisted`. Output: `openrouter-image-endpoints-<date>.json`.
2. For catalog ids missing from step 1, check `GET /api/v1/models/<id>/endpoints`: 0 endpoints means delisted, so add a `RETIRED_MODELS` entry.
3. Free probe: `POST /api/v1/chat/completions` with `modalities: ["audio"]`, `max_tokens: 1`, for every image id. Record `chat-routable`, `image-api-only` or the verbatim delisting message, plus `/api/v1/models/<id>/endpoints` for the Conversation set and candidates. Output: `openrouter-image-chat-routes-<date>.json`.
4. `GET /api/v1/models`: code-SVG candidates (image input, `reasoning`, `expiration_date`, `benchmarks.design_arena` `svg` rank), then `/endpoints` for standard prices and the smallest `max_completion_tokens`.
5. Point `ImageGenerationModes.test.ts` and `OpenRouterImageClient.test.ts` at the new fixtures and run `npm test`. Every capability or price mismatch fails by row. Fix the catalog, never the expectation.
