<p align="center">
  <img src="assets/pixel-minion-icon.png" alt="Pixel Minion" width="128"/>
</p>

# Changelog

For detailed technical documentation, see [docs/CHANGELOG-DETAILED.md](docs/CHANGELOG-DETAILED.md).

## [Unreleased]

## [1.7.0] - 2026-12-15

### Added

- Generate and refine editable SVG with GPT-6.3 Astra, DeepSeek V4.1 Flash 1214, Gemini 4 Hydrogen, or Muse Spark 1.3. All four accept image references. GPT-6.3 Astra is now recommended and GPT-6.2 Astra remains available.

### Changed

- Saved Nano Banana 2 Preview and Nano Banana Pro Preview selections move to their stable equivalents ahead of the December 28 retirement. To continue work from a preview Conversation, start a new thread from its last image. The Image and SVG defaults stay the same.

## [1.6.0] - 2026-12-09

### Added

- **Nano Banana 3** — Google's newest image model, in both Conversation and Single Shot, now the recommended Nano Banana.
- **Single Shot image models** — FLUX 3.1 Image (1K to 4K, including new 2.5K and 3.5K tiers), MAI-Image 2.7, Recraft V4.1 Flash V2, Meta Muse Image, and MiniMax H3 Image and H3 Image Highspeed (up to 16 reference images).
- **SVG model** — Gemini 4 Carbon, ranked first for SVG on Design Arena, is now a recommended code SVG model.
- More aspect ratios and reference slots where providers added them: GPT Image, Recraft, Krea 2, FLUX.2 Pro, Grok Imagine (up to 5 references), Qwen Image 2.1 Turbo (up to 10), and 1.5K output for Seedream 5.0 Flash and Pro.

### Changed

- Gemini 4 Argon shows its current price ($4/$20 per 1M tokens, up from $2/$10).

### Removed

- GPT Image 1, GPT Image 1 Mini, GPT-5 Image Mini, MAI-Image 2.5 and MAI-Image 2.5 Pro, which OpenRouter no longer serves. A saved selection switches to GPT Image 2, GPT Image 2.6 Flare, GPT-5.4 Image 2 or MAI-Image 2.6.
- GPT-5 Image, which OpenRouter retires on December 11, 2026. A saved selection switches to GPT-5.4 Image 2, now the only GPT model with Conversation support.

## [1.5.0] - 2026-11-20

### Added

- **SVG models** — Generate editable SVG and refine it with GPT-6.2 Astra, GPT-6.2 Sol, or Gemini 4 Neon. All three accept image references.
- **Single Shot image models** — MAI-Image 2.7 Flash accepts up to five reference images. Seedream 5.5 accepts up to ten and supports seeds and 1K, 1.5K, and 2K output.

### Fixed

- GPT-6.2 SVG requests now omit the unsupported temperature setting.

## [1.4.0] - 2026-11-12

### Added

- **A new look that matches Frame Minion and Prose Minion**
  - Pixel's own brand colours (ember and oxblood, from the logo), and the full-colour logo in the header.
  - Cleaner Image and SVG tabs: controls stack neatly, and generated images and SVGs have room to breathe even in a narrow sidebar.
  - One consistent style for fields and buttons, a refreshed Settings panel, and friendlier empty states.
- **New model browser** - The Image, SVG and Settings model pickers open the same browser as Frame Minion: search, three ways to group models (by provider, by family, by release date), and a card for each model showing its price, what the estimate assumes, badges and a short description. The current model is scrolled into view when the browser opens, and the browser works from the keyboard and with screen readers.
- **OpenRouter balance in the header.**
  - See your remaining credit at a glance and expand it for details.
  - It refreshes automatically after each generation and whenever you change your API key.
  - Switching to a different API key clears the old account's balance straight away while the new one loads.
  - If a refresh can't reach OpenRouter, the last known balance stays on screen, marked as last known.
  - It tells you clearly when the balance can't be read, the key is invalid, or you're offline.
- **Accessibility**
  - Full keyboard support for tabs and dialogs: arrow keys move between tabs, focus stays inside an open dialog and returns when it closes, and Escape closes only the top dialog.
  - High-contrast theme support.
  - Respects "reduce motion".
- **New image models**
  - ⭐ Nano Banana 2.1 - Google's newest Flash-tier image model, at half Nano Banana 2's output price
  - Seedream 5.0 Pro, Seedream 5.0 Lite and Seedream 5.0 Flash
  - MAI-Image 2.6 and MAI-Image 2.6 Flash
  - Riverflow V2.6 Pro
  - Grok Imagine Image 2.0
- **OpenRouter's Image API**
  - The Image tab now uses OpenRouter's dedicated image endpoint, which is how most newer image models are offered. It unlocks:
  - ⭐ GPT Image 2, GPT Image 1 and GPT Image 1 Mini, plus GPT Image 2.5 and 2.6 (Sunburst for detail, Flare for speed)
  - FLUX.3 Image and FLUX.3 Image Klein (very low cost)
  - Qwen Image 3 Pro, Qwen Image 3 and Qwen Image 2.1 Turbo
  - Krea 2 Large, Krea 2 Medium and Krea 2 Medium Turbo
  - Krea K3 Edit and Recraft V4 Styles / Styles Pro, which work from images you attach
  - Recraft V4.1 Flash, a very cheap text-to-image model
- **Controls that fit the model** - Each model shows only the options it supports: the aspect ratios it offers (including Auto, where the model picks), a Resolution choice (from 512 or 768 up to 4K) where it has output sizes, and a Seed only where the model takes one. The reference-image button allows as many images, and the file types, as the model accepts.
- **Conversations that survive a restart** - Models with a conversational route (the Nano Banana family and the GPT-5 image models) keep the whole conversation, including the model's own notes on earlier images, so a refinement still has full context after VS Code reloads. Other models refine by sending your latest image with the new prompt. The result card shows which kind of thread you are in and the settings it keeps.
  - Conversations are saved per workspace, and a crash while saving keeps the previous copy.
  - A conversation that grows past 64 MB keeps working while VS Code stays open, and says up front that it can't be picked up again after a restart.
  - Closing and reopening the Pixel Minion view while an image is generating no longer disturbs the conversation.
- **Choose Conversation or Single Shot** - A toggle at the top of the Image tab picks how your next thread works. Conversation keeps every earlier message and image as context (models with a conversational route only); Single Shot sends just your prompt and the images you attach, and a follow-up works from the latest image. The model list shows only the models that support the chosen mode, and a short note says which OpenRouter endpoint it uses. A new install starts in the mode that suits your default model. The toggle changes only when you click it or press Enter or Space, so moving through it with the keyboard never starts a new thread.
- **Earlier threads** - Starting a new thread, or switching modes, keeps the previous one in history. Back/forward arrows in the top-right corner of the results pane show one thread at a time, with a position counter. You can save its images, start again from one of them, or delete it. Browsing an earlier thread hides the current refinement box while preserving its unsent text. The five most recent earlier threads are kept when VS Code reloads, and a note says when older ones won't be. If a new Generate fails, the thread you were on comes back instead of moving to Earlier threads.
- **Start a new thread from any image** - Each generated image has a button that starts a new conversation or Single Shot with that image attached, shown when the selected model can take that image.
- **Custom model ids in Settings** - Type any OpenRouter model id (`vendor/model`) as the default Image or SVG model, for models that aren't in the list yet. An unlisted image model runs as Single Shot with automatic dimensions; a variant of a listed model keeps that model’s constraints. An id that differs from a listed model only in capitalisation selects the listed model, and an image (raster) model is refused as the SVG default because it can't produce SVG.
- **New SVG code models**
  - ⭐ Claude Opus 5.5, ⭐ Claude Fable 5.2 and ⭐ GPT-6.1 Sol
  - Claude Sonnet 5.5, Claude Haiku 5.5 (budget), GPT-6 Astra, GPT-6.1 Terra, Gemini 4 Argon, Gemini 3.8 Flash (budget) and Grok 4.7

### Changed

- **Honest price estimates** - Each model's price now follows how it is actually billed: per image, per megapixel or per token. Per-image estimates for token-billed models come from each model's own reference, so GPT-5.4 Image 2 now reads ≈ $0.211 per image at 1K high quality instead of ≈ $0.039. This corrects the estimate; OpenRouter's prices did not go up. Extra charges for reference images are shown where OpenRouter lists them.
- **SVG models are grouped by how they make SVG** - "Native SVG" (Recraft) or "SVG code". Code models show their per-token price, with an approximate cost per SVG and a note when the model reasons by default.
- **Older SVG models keep working** - Claude Opus 5, Claude Fable 5 and 5.1, GPT-5.6 Sol, GPT-5.6 Sol Pro, GPT-5.4 and Gemini 3.1 Pro left the list for their newer versions. If one of them is selected, it stays selected and is labelled "Custom".
- **GPT-5 Image Mini and GPT-5 Image** show their OpenRouter retirement dates, December 1 and December 11, 2026, respectively.
- **Threads started before this update open as Single Shot**: a refinement sends the latest image with your new prompt (earlier prompts aren't resent), because there is no saved conversation to replay. If such a thread used an aspect ratio its model doesn't offer, it continues at one the model does.
- **Generated images keep their real shape** - The result card follows the image's actual dimensions instead of a square, so a model that picks its own size is shown as it came back.
- **Image history saved between sessions has a size limit** - Very large image histories keep your prompts and settings but may leave out older previews; a note says so while it applies, and a refinement that needs a missing image tells you how to continue. Save the images you want to keep.
- **Very tall or wide images fit the panel** - A 1:8 or 8:1 result is shown letterboxed in a card of normal height instead of a card thousands of pixels tall.
- **Saved models that are no longer available switch automatically** to a working model, with a note in the Pixel Minion output log: Grok Imagine (Image Quality) → Grok Imagine Image 2.0, Claude Opus 4 and Claude Opus 5 Fast → Claude Opus 5.5, and the Riverflow V2 preview tiers → Riverflow V2.5.
- The model picker in each tab is the same height and style as the fields beside it.
- In a wider sidebar the Image tab's controls sit in two columns (Model and Aspect Ratio, then Resolution and Seed), as in Frame Minion.
- The "Your images appear here" note now sits just below the controls instead of far down a tall sidebar, and says what to press for the selected mode.

### Fixed

- **Custom model variants keep their limits.** Adding a routing suffix such as `:nitro` to a known image model no longer bypasses its reference-image, format, seed or dimension restrictions. The full ID is still sent to OpenRouter; variants without a verified Conversation route remain Single Shot only.
- Krea, MAI-Image and Recraft V4.1 models no longer fail with "No endpoints found that support the requested output modalities".
- **Requests a model can't take are stopped before they are sent** - Attaching reference images to a text-only model, generating with a reference-only model before attaching one, or keeping more images than a new model accepts after switching now blocks Generate with a note saying what to change, instead of failing at OpenRouter.
- A model's reply that isn't a PNG, JPEG, WebP or GIF image is refused instead of being shown under a guessed format.
- **Errors say why.** When OpenRouter refuses a request (for example a moderation refusal, an unsupported option or a model with no available provider), the message now includes OpenRouter's own reason instead of only "404 Not Found" or "No images returned". If one image in a response is unusable, the others are still shown.
- **A failed Generate keeps your previous images.** Generate no longer throws away the current conversation until the new one has succeeded; if the new request fails, the previous conversation comes back and can still be refined.
- **An attached SVG doesn't use up a reference-image slot.** Its markup is sent as text with your prompt, so it works with every model, including ones that take no reference images.
- Screen readers announce why Generate is unavailable (for example, that a prompt or a reference image is needed).
- **Long SVGs from code models could come back cut off** - Most code models reason before they answer, and that reasoning counts against the response limit. SVG requests now allow up to 32,000 tokens (was 16,384).
- The SVG model browser grouped Gemini text models with the image models.
- **Answers land where they belong.** Every generation, refinement, prompt enhancement and save now carries its own request id. A late or repeated answer can no longer replace a newer result, and an Enhance Prompt error in one tab no longer stops the other tab's spinner or appears in both tabs.
- **A failed turn is not sent again.** When a generation or refinement fails, its prompt is dropped instead of being resent with your next refinement. Starting a second refinement of the same conversation while one is running is refused instead of mixing the two.
- **An attached SVG reaches the model once.** On the Image tab, an attached SVG's markup was sent twice with the first prompt. It is now sent once and stays with the turn it was attached to, including after VS Code restarts.
- **Refine keeps the conversation's own settings.** A refinement always uses the model and aspect ratio the conversation started with, also after a restart, and no longer picks up attachments added afterwards: those apply to your next Generate, and a note says so.
- **"Saved" means saved.** The checkmark now waits until the file is written. Cancelling the save dialog or a failed write no longer shows "Saved", and a cancel is no longer reported as an error. A save the extension couldn't handle at all stops spinning and says why, without interrupting a generation in progress.
- **WebP and GIF images keep their format when saved.** Files are named after the image's real format (`.png`, `.jpg`, `.webp`, `.gif`) instead of always `.jpg`. Data that isn't a supported image is refused instead of being saved under the wrong name.
- A failed settings change now shows its error in the tab you are looking at, without stopping a generation in progress.
- The panel no longer re-saves all of its state, including every generated image, each time it redraws.
- **Enhance Prompt no longer rewrites a prompt you have moved on from.** If you press Generate or clear the conversation while an enhancement is still running, the enhancement is discarded, and a change you type while it runs is kept.
- **A request that fails unexpectedly no longer spins forever.** It now ends with an error, and an error that can't be matched to a request is shown in the tab you are looking at instead of being lost.
- **Refine on the SVG tab follows the conversation's model.** A Recraft conversation can no longer be "refined" by switching the picker to a text model (which sent the whole conversation to Recraft), and a text-model conversation can still be refined after you pick Recraft for your next Generate.
- After VS Code restarts, refining an SVG that was generated from a reference image still sends that image.
- SVG previews keep the conversation's aspect ratio when you change the picker.

### Security

- **Generated SVGs are previewed in isolation.** The SVG tab no longer inserts generated markup into the panel, so an SVG's styles can't restyle or hide the panel (including Settings and the API key field), and nothing in it can run. Animated SVGs still animate.
- **Unsafe SVGs are neither previewed nor saved.** An SVG that would run code or load something from the internet when opened, or that reports to a tracking address when one of its links is clicked, or that isn't a well-formed SVG under 2 MB, shows a short explanation and its code instead, and Save is turned off for it. SVGs that use unexpected XML namespaces or declare a character encoding other than UTF-8 are refused too. A saved `.svg` can't run script when you open it in a browser. Recraft's vector SVGs, including their content-credentials metadata, are unaffected.
- **Checking an SVG is quick whatever it contains.** A very large or deliberately malformed SVG no longer stalls the extension while it is checked.
- **Saving stays in your workspace.** If the Output Directory setting (which a project's `.vscode/settings.json` can set) points outside the workspace folder, saving is refused with an explanation instead of writing there. A file name that points anywhere else, that Windows treats as a device (such as `CON` or `NUL.svg`), that ends in a dot or that hides its real extension with right-to-left characters is refused.

## [1.3.0] - 2026-05-20

### Added

- **Recraft Vector SVG Models** - Native vector (SVG) generation from prompts via Recraft's image-output models
  - ⭐ Recraft V4.1 Pro Vector (now the default SVG model)
  - Recraft V4 Vector (budget tier)
  - Output is real `<svg>` markup, not raster traced to vectors
- **New Image Models**
  - Recraft raster: V4.1 Pro, V4 Pro, V4, V3 (text-to-image)
  - Grok Imagine (Image Quality) - xAI's image generation model
- **New SVG Text Models**
  - ⭐ Claude Opus 4.7 - now the top recommendation for high-quality SVG codegen
  - OpenAI GPT-5.4
  - Google Gemini Flash 3.5

### Fixed

- **Seedream 4.5 generation errors** - Was sending unsupported `image+text` output modalities, getting 404. Now correctly requests `image` only.
- **Gemini Flash 3.0 pricing** - Catalog had stale $0.15/$0.60, now correctly reflects $0.50/$3.00 per million tokens.
- **Claude Opus 4 mislabel** - Was displayed as "Claude Opus 4.5" but pointed to the different `claude-opus-4` model. Display name now matches the model.

### Changed

- **Default SVG model** is now Recraft V4.1 Pro Vector (was GPT-5.3 Codex). Existing users keep their current selection.
- **Refine** input on the SVG tab is automatically disabled when a Recraft vector model is selected, with a hint explaining that Recraft regenerates from scratch instead of iterating. Start a new generation to change the prompt.
- Recraft vector entries display "1:1 only" because Recraft ignores `aspect_ratio` for vector output. Raster Recraft models honor the aspect ratio normally.

### Removed

- **Stale catalog entries** with no live OpenRouter endpoints: Gemini 2.5 Flash Image Preview (image tab), Gemini Pro 3.0 (SVG tab).

---

## [1.2.3] - 2026-04-24

### Added

- **New Image Generation Model**
  - GPT-5.4 Image 2 (openai/gpt-5.4-image-2) - Latest OpenAI image model on OpenRouter

### Changed

- Updated Nano Banana 2 pricing metadata to match OpenRouter's current model API

---

## [1.2.2] - 2026-03-04

### Fixed

- **Gemini Image Continuation Reliability**
  - Preserves Gemini reasoning metadata and applies safe continuation fallback behavior when unsigned assistant image parts are returned
  - Prevents continuation failures caused by thought-signature validation in multi-turn image conversations

- **FLUX and Riverflow Request Compatibility**
  - Uses model-specific output modalities for OpenRouter image requests
  - FLUX and Sourceful Riverflow models now request image-only output instead of image+text, resolving 404 endpoint errors

---

## [1.2.1] - 2026-03-03

### Added

- **New Image Generation Model**
  - Nano Banana 2 (google/gemini-3.1-flash-image-preview) - Latest Gemini Flash image model, now the recommended default

- **New SVG Generation Models**
  - Gemini Pro 3.1 (google/gemini-3.1-pro-preview) - Latest Google Pro model
  - GPT-5.3 Codex (openai/gpt-5.3-codex) - Latest OpenAI coding model, now the default

### Changed

- Default image model updated from Nano Banana (Gemini 2.5 Flash) to Nano Banana 2 (Gemini 3.1 Flash)
- Default SVG model updated from GPT-5.2 Codex to GPT-5.3 Codex

---

## [1.2.0] - 2026-02-11

### Added

- **New Image Generation Models**
  - FLUX.2 Klein 4B (black-forest-labs/flux.2-klein-4b) - Fastest and cheapest FLUX.2 variant
  - Riverflow V2 Pro (sourceful/riverflow-v2-pro) - Top-tier GA Sourceful model
  - Riverflow V2 Fast (sourceful/riverflow-v2-fast) - Fast GA Sourceful model

- **New SVG Generation Models**
  - Claude Opus 4.6 (anthropic/claude-opus-4.6) - Latest Anthropic model, cheaper than Opus 4
  - GPT-5.2 Codex (openai/gpt-5.2-codex) - Latest OpenAI coding model, now the default

### Changed

- Default SVG model updated from GPT-5.1 Codex to GPT-5.2 Codex

---

## [1.1.1] - 2025-12-27

### Added

- **New Image Generation Model**
  - ByteDance Seedream 4.5 (bytedance-seedream/seedream-4.5) - Advanced image generation from ByteDance

---

## [1.1.0] - 2025-12-18

### Added

- **New Image Generation Models**
  - FLUX.2 Max (black-forest-labs/flux.2-max) - Top-tier image model from Black Forest Labs
  - Riverflow V2 Max Preview (sourceful/riverflow-v2-max-preview)
  - Riverflow V2 Standard Preview (sourceful/riverflow-v2-standard-preview)
  - Riverflow V2 Fast Preview (sourceful/riverflow-v2-fast-preview)

- **New SVG Generation Model**
  - Gemini Flash 3.0 (google/gemini-3-flash-preview) - Fast reasoning model for SVG generation

- **Sourceful Size Warning** - Displays a warning when reference images exceed Sourceful's 4.5MB request limit

### Changed

- Added 16 new unit tests for size warning utility functions

---

## [1.0.2] - 2025-12-01

### Fixed

- **SVG Extraction Fallback** - `extractSVG()` now throws a clear error instead of returning raw content when no valid SVG is found. Prevents displaying AI explanations as "SVG code". (Debt-001)

### Added

- **PromptLoader Service** - Centralized system prompt management via `resources/system-prompts/` directory with caching support. (Feature-001)
- **SVG Architect Prompts** - Placeholder prompts for upcoming multi-agent SVG generation pipeline
- 35 new tests (16 for SVG extraction, 19 for PromptLoader)

---

## [1.0.1] - 2025-12-01

### Fixed

- **SVG Model Race Condition** - Fixed race condition where concurrent SVG generation requests with different models could interfere with each other. Models are now passed per-request instead of using shared state. (Debt-006)

### Changed

- `setModel()` method on `OpenRouterDynamicTextClient` is now deprecated. Pass model in `createCompletion()` options instead.

### Added

- 32 new tests for `OpenRouterDynamicTextClient` covering concurrent request handling

---

## [1.0.0] - 2025-11-30

### Overview

First release of Pixel Minion - AI-powered image and SVG generation inside VS Code.

### Added

- **Image Generation Tab** - Text-to-image and image-to-image generation
  - Multi-turn conversations for iterative refinement
  - Reference image upload for context
  - SVG attachment support (sent as text context)
  - Aspect ratio selection (1:1, 16:9, 9:16, 4:3, 3:4)
  - Seed control for reproducible results
  - Enhance Prompt button for AI-powered prompt improvement
  - Per-turn token usage and cost display

- **SVG Generation Tab** - Vector graphics generation using text models
  - Multi-turn conversations for refinement
  - Reference image upload
  - Multi-size preview (32px, 64px, 128px thumbnails)
  - Code view with copy functionality
  - Per-turn token usage and cost display

- **Model Support**
  - Image: Gemini 2.5 Flash (Nano Banana), GPT-5 Image, FLUX.2 Pro/Flex
  - SVG: GPT-5.1 Codex (default), Gemini Pro 3.0, Claude Opus 4.5

- **Token Usage Tracking** - Real-time token counts and cost display per generation turn

- **Settings**
  - OpenRouter API key management (secure storage)
  - Model selection for Image and SVG
  - Output directory configuration

### Security

- **Secure API Key Storage** - API keys stored in OS keychain via VS Code SecretStorage

### Architecture

- Clean Architecture with TypeScript
- Message Envelope pattern for extension-webview communication
- React-based webview UI with VS Code theming
- Three-Suite AI Infrastructure (Text, Image, SVG orchestrators)

---

## Support & Feedback

**Issues**: [GitHub Issues](https://github.com/okeylanders/pixel-minion-vscode/issues)

**Documentation**: See [README.md](README.md) for comprehensive usage guide

**Support Development**: [Buy me a coffee](https://buymeacoffee.com/okeylanders)

---

**Thank you for using Pixel Minion! Happy creating!**
