/**
 * Saved model ids that can no longer reach a request (or are about to stop), and where each moves.
 *
 * Pure static data next to the catalogs it points into. SettingsHandler
 * applies it on read and persists the replacement, so a stale
 * `pixelMinion.imageModel` or `pixelMinion.svgModel` never reaches a request.
 *
 * Verified 2026-11-07 and 2026-12-09: delisted ids against `/api/v1/models`,
 * `/api/v1/images/models`, each id's `/endpoints` record and the free chat
 * routing probe (see docs/model-catalog-audit-2026-11-07.md and
 * docs/model-catalog-audit-2026-12-09.md).
 *
 * Models OpenRouter serves only through its Image API used to be listed here
 * too (reason `images-api-only`). Pixel speaks that API since roadmap P3, so
 * those ids are catalog models again and nothing migrates them.
 *
 * Superseded-but-live ids (a model replaced in the curated list by a newer
 * generation) are deliberately NOT listed: OpenRouter still serves them, so a
 * saved selection keeps working and shows as "Custom" in the picker rather
 * than silently switching models and prices under the user.
 */

/** Why a saved model id can no longer be used by Pixel Minion. */
export type RetiredModelReason =
  /** OpenRouter no longer serves the model ("no provider serves this model anymore"). */
  | 'delisted'
  /**
   * OpenRouter has announced an `expiration_date` that falls before or soon
   * after a release ships, so the release retires it rather than ship a
   * model that stops working in users' hands.
   */
  | 'expiring';

export interface RetiredModel {
  replacement: string;
  reason: RetiredModelReason;
}

export const RETIRED_MODELS: Readonly<Record<string, RetiredModel>> = {
  // Both preview aliases expire on 2026-12-28. Their stable counterparts support both modes.
  'google/gemini-3.1-flash-image-preview': { replacement: 'google/gemini-3.1-flash-image', reason: 'expiring' },
  'google/gemini-3-pro-image-preview': { replacement: 'google/gemini-3-pro-image', reason: 'expiring' },
  // Delisted — the first five shipped in v1.3.0. Each points at the catalog's successor
  // (a test pins that every replacement is a catalog id).
  'x-ai/grok-imagine-image-quality': { replacement: 'x-ai/grok-imagine-image-2.0', reason: 'delisted' },
  'sourceful/riverflow-v2-max-preview': { replacement: 'sourceful/riverflow-v2.5-pro', reason: 'delisted' },
  'sourceful/riverflow-v2-standard-preview': { replacement: 'sourceful/riverflow-v2.5-pro', reason: 'delisted' },
  'sourceful/riverflow-v2-fast-preview': { replacement: 'sourceful/riverflow-v2.5-fast', reason: 'delisted' },
  'anthropic/claude-opus-4': { replacement: 'anthropic/claude-opus-5.5', reason: 'delisted' },
  'anthropic/claude-opus-5-fast': { replacement: 'anthropic/claude-opus-5.5', reason: 'delisted' },
  // Delisted before 2026-12-09 (0 endpoints; the probe answers "no provider serves this model anymore",
  // or for MAI "deprecated by Microsoft on Nov 27, 2026. Use … microsoft/mai-image-2.6 (GA)").
  'openai/gpt-image-1': { replacement: 'openai/gpt-image-2', reason: 'delisted' },
  // No Mini tier remains; Flare is OpenAI's speed-optimized Image API model.
  'openai/gpt-image-1-mini': { replacement: 'openai/gpt-image-2.6-flare', reason: 'delisted' },
  // Conversation-capable successor at a lower token rate than GPT-5 Image.
  'openai/gpt-5-image-mini': { replacement: 'openai/gpt-5.4-image-2', reason: 'delisted' },
  'microsoft/mai-image-2.5': { replacement: 'microsoft/mai-image-2.6', reason: 'delisted' },
  'microsoft/mai-image-2.5-pro': { replacement: 'microsoft/mai-image-2.6', reason: 'delisted' },
  // Expiring: the chat feed's expiration_date is 2026-12-11, two days after v1.6.0. Same Conversation route,
  // lower token rate ($8/$30 vs $10/$40 per 1M).
  'openai/gpt-5-image': { replacement: 'openai/gpt-5.4-image-2', reason: 'expiring' },
};

/** Replacement id per retired id (derived from {@link RETIRED_MODELS}). */
export const RETIRED_MODEL_REPLACEMENTS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(RETIRED_MODELS).map(([id, retired]) => [id, retired.replacement])
);
