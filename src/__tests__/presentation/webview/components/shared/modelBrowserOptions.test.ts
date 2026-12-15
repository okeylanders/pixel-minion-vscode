/**
 * Model Browser option mapping. The "image pricing labels" block is ported
 * from frame-minion@40e7949 (modelBrowserOptions.test.ts), limited to rows
 * Pixel ships; the SVG block is Pixel-only.
 */
import {
  customSvgModelToBrowserOption,
  modelDefinitionToBrowserOption,
  svgModelToBrowserOption,
} from '../../../../../presentation/webview/components/shared/modelBrowserOptions';
import { OPENROUTER_IMAGE_MODELS, OPENROUTER_SVG_MODELS } from '../../../../../shared/models';
import type { ImageModelDefinition, SvgModelDefinition } from '../../../../../shared/types/providers';

const imageModel = (id: string): ImageModelDefinition => {
  const model = OPENROUTER_IMAGE_MODELS.find((entry) => entry.id === id);
  if (!model) throw new Error(`missing image model in catalog: ${id}`);
  return model;
};

const svgModel = (id: string): SvgModelDefinition => {
  const model = OPENROUTER_SVG_MODELS.find((entry) => entry.id === id);
  if (!model) throw new Error(`missing SVG model in catalog: ${id}`);
  return model;
};

/** Strict calendar date: YYYY-MM-DD that round-trips through Date. */
const isCalendarDate = (value: string | undefined): boolean =>
  !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

describe('modelBrowserOptions', () => {
  describe('image pricing labels', () => {
    it.each(OPENROUTER_IMAGE_MODELS)('shows a per-image comparison, or says why there is none, for $id', model => {
      const pricing = model.imagePricing;
      const perImage = pricing?.approxUsdPerImage ?? (pricing?.unit === 'image' ? pricing.output : undefined);
      const option = modelDefinitionToBrowserOption(model);
      if (perImage === undefined) {
        // Never a fabricated number: the native rate, with the reason in the details.
        expect(pricing?.approxNote).toBeTruthy();
        expect(option.costLabel).toMatch(/per 1M image tokens|per megapixel/);
        expect(option.costDescription).toContain(`No per-image estimate: cost ${pricing!.approxNote}.`);
        expect(option.costDescription).toContain(pricing!.approxBasis!);
        return;
      }
      expect(perImage).toBeGreaterThan(0);
      expect(Number.isFinite(perImage)).toBe(true);
      expect(option.costLabel).toMatch(/^≈ \$[\d.]+ \| image/);
      expect(option.costLabel).not.toMatch(/varies by|per 1M/);
      if (pricing?.unit !== 'image') expect(option.costDescription).toBeTruthy();
    });

    it('keeps the GPT Image 2.6 rows on their native rate: no per-image reference was verifiable', () => {
      for (const id of ['openai/gpt-image-2.6-sunburst', 'openai/gpt-image-2.6-flare']) {
        const option = modelDefinitionToBrowserOption(imageModel(id));
        expect(option.costLabel).toBe('$8/$30 per 1M image tokens');
        expect(option.costDescription).toMatch(/^\$8\/\$30 per 1M image tokens \(input\/output\)\. No per-image estimate: cost varies by size & quality\./);
      }
    });

    it('charges the per-reference rates the Image API itemizes', () => {
      expect(modelDefinitionToBrowserOption(imageModel('krea/k3-edit')).costLabel).toBe('≈ $0.05 | image @ 1K · one reference');
      expect(modelDefinitionToBrowserOption(imageModel('qwen/qwen-image-3-pro')).costDescription).toContain('Reference images add $0.003 each');
      expect(modelDefinitionToBrowserOption(imageModel('black-forest-labs/flux-3-image-klein')).costLabel).toBe('≈ $0.008 | image @ 768 · list rate');
    });

    it.each(['openai/gpt-5.4-image-2'])(
      'excludes language-model overhead explicitly for %s', id => {
        expect(modelDefinitionToBrowserOption(imageModel(id)).costDescription)
          .toContain('Language-model and reasoning charges are also additional');
      },
    );

    it('uses the documented model-specific Gemini output token counts', () => {
      expect(imageModel('google/gemini-3.1-flash-image').imagePricing?.approxUsdPerImage).toBeCloseTo(1120 * 60 / 1e6);
      expect(imageModel('google/gemini-3-pro-image').imagePricing?.approxUsdPerImage).toBeCloseTo(1120 * 120 / 1e6);
      expect(imageModel('google/gemini-2.5-flash-image').imagePricing?.approxUsdPerImage).toBeCloseTo(1290 * 30 / 1e6);
    });

    it('labels per-image models with a flat $/image', () => {
      const option = modelDefinitionToBrowserOption(imageModel('recraft/recraft-v4'));
      expect(option.costLabel).toBe('≈ $0.04 | image');
      expect(option.badges).toContainEqual({ label: 'per image' });
      expect(option.badges).toContainEqual({ label: 'image output' });
    });

    it('leads with per-image estimates while preserving native input and output rates', () => {
      // gemini-2.5-flash-image bills input ($0.30/1M) AND output ($30/1M);
      // i2i/reference requests pay both, so the details retain both rates.
      const option = modelDefinitionToBrowserOption(imageModel('google/gemini-2.5-flash-image'));
      expect(option.costLabel).toBe('≈ $0.0387 | image @ 1K');
      expect(option.costDescription).toContain('$0.3/$30 per 1M image tokens (input/output)');
      expect(option.badges).toContainEqual({ label: 'per token' });
    });

    it('prices GPT-5.4 Image 2 from the GPT Image 2 high-quality reference, not a Gemini token count', () => {
      const option = modelDefinitionToBrowserOption(imageModel('openai/gpt-5.4-image-2'));
      expect(option.costLabel).toBe('≈ $0.211 | image @ 1K · high');
      expect(option.costDescription).toContain('1024×1024, high quality');
    });

    it('labels megapixel-billed models per-megapixel with a ~1MP per-image translation', () => {
      const option = modelDefinitionToBrowserOption(imageModel('black-forest-labs/flux.2-pro'));
      expect(option.costLabel).toBe('≈ $0.03 | image @ ~1 MP');
      expect(option.costDescription).toContain('$0.03 per megapixel (output)');
      expect(option.badges).toContainEqual({ label: 'per megapixel' });
      // flux.2-flex bills input per-megapixel too — dual-rate form.
      expect(modelDefinitionToBrowserOption(imageModel('black-forest-labs/flux.2-flex')).costDescription)
        .toContain('$0.06/$0.06 per megapixel (input/output)');
    });

    it('omits the cost label and renders exactly the base badge set when unpriced', () => {
      // Unknown custom models must not inherit a fabricated default price.
      const option = modelDefinitionToBrowserOption({ id: 'custom/unpriced-image', displayName: 'Unpriced image' });
      expect(option.costLabel).toBeUndefined();
      expect(option.badges).toEqual([{ label: 'image output' }]);
    });
  });

  describe('2026-11-07 catalog refresh', () => {
    it.each([
      ['google/gemini-nano-banana-2.1', '2026-10-06'],
      ['sourceful/riverflow-v2.6-pro', '2026-10-29'],
      ['bytedance-seed/seedream-5-0-flash', '2026-10-01'],
      ['microsoft/mai-image-2.6', '2026-09-04'],
      ['microsoft/mai-image-2.6-flash', '2026-09-04'],
      ['bytedance-seed/seedream-5-0-lite', '2026-08-13'],
      ['bytedance-seed/seedream-5-0-pro', '2026-08-12'],
      ['x-ai/grok-imagine-image-2.0', '2026-08-11'],
    ])('dates the new image model %s by its OpenRouter creation date', (id, date) => {
      expect(modelDefinitionToBrowserOption(imageModel(id)).releaseDate).toBe(date);
    });

    it.each([
      ['openai/gpt-6.1-terra', '2026-10-26'],
      ['google/gemini-4-argon', '2026-10-13'],
      ['anthropic/claude-haiku-5.5', '2026-10-07'],
      ['openai/gpt-6.1-sol', '2026-09-29'],
      ['anthropic/claude-sonnet-5.5', '2026-09-28'],
      ['anthropic/claude-opus-5.5', '2026-09-22'],
      ['x-ai/grok-4.7', '2026-09-21'],
      ['openai/gpt-6-astra', '2026-09-04'],
      ['google/gemini-3.8-flash', '2026-09-02'],
      ['anthropic/claude-fable-5.2', '2026-11-09'],
    ])('dates the new SVG code model %s by its OpenRouter creation date', (id, date) => {
      expect(svgModelToBrowserOption(svgModel(id)).releaseDate).toBe(date);
    });

    it('keeps Nano Banana 2.1’s measured, labelled per-image estimate (no longer starred: Nano Banana 3 succeeds it)', () => {
      const option = modelDefinitionToBrowserOption(imageModel('google/gemini-nano-banana-2.1'));
      expect(option.costLabel).toBe('≈ $0.036 | image @ 1K');
      expect(option.costDescription).toContain('$1.5/$30 per 1M image tokens (input/output)');
      expect(option.costDescription).toContain('OpenRouter benchmark median');
      expect(option.badges).not.toContainEqual({ label: 'recommended', tone: 'accent' });
    });

    it.each([
      ['openai/gpt-5.4-image-2', '$8/$30 per 1M image tokens (input/output)'],
    ])('shows the input-image rate OpenRouter itemizes for %s', (id, rates) => {
      expect(modelDefinitionToBrowserOption(imageModel(id)).costDescription).toContain(rates);
    });

    it.each([
      ['microsoft/mai-image-2.6', '≈ $0.039 | image'],
      ['microsoft/mai-image-2.6-flash', '≈ $0.0195 | image'],
    ])('makes the %s token-budget assumption visible', (id, label) => {
      const option = modelDefinitionToBrowserOption(imageModel(id));
      expect(option.costLabel).toBe(label);
      expect(option.costDescription).toContain('Assumes 1,024 image output tokens');
    });

    it.each([
      ['sourceful/riverflow-v2.6-pro', '≈ $0.13 | image @ 1K', '$0.157'],
      ['sourceful/riverflow-v2.5-pro', '≈ $0.13 | image @ 1K', '$0.248'],
      ['sourceful/riverflow-v2-pro', '≈ $0.15 | image @ 1K', '$0.20'],
      ['bytedance-seed/seedream-5-0-pro', '≈ $0.045 | image @ 1K', '$0.003'],
      ['x-ai/grok-imagine-image-2.0', '≈ $0.04 | image @ 1K', '$0.01 each'],
    ])('labels %s at its lowest list tier and explains what can cost more', (id, label, detail) => {
      const option = modelDefinitionToBrowserOption(imageModel(id));
      expect(option.costLabel).toBe(label);
      if (detail) expect(option.costDescription).toContain(detail);
    });

    it('prices the refreshed SVG code models per 1M tokens with the house estimate', () => {
      expect(svgModelToBrowserOption(svgModel('openai/gpt-6.1-sol')).costLabel).toBe('$2/$10 per 1M');
      expect(svgModelToBrowserOption(svgModel('anthropic/claude-opus-5.5')).costDescription)
        .toContain('≈ $0.084 per SVG');
      expect(svgModelToBrowserOption(svgModel('google/gemini-3.8-flash')).costDescription)
        .toContain('≈ $0.01575 per SVG');
      // Haiku 5.5 reasons only on request (the feed omits default_enabled).
      expect(svgModelToBrowserOption(svgModel('anthropic/claude-haiku-5.5')).costDescription)
        .toBe('≈ $0.0021 per SVG at about 1k input and 4k output tokens. Longer or more detailed SVGs cost more.');
    });
  });

  describe('2026-12-09 catalog refresh', () => {
    it.each([
      ['google/gemini-nano-banana-3', '2026-12-08'],
      ['black-forest-labs/flux-3-1-image', '2026-12-03'],
      ['microsoft/mai-image-2.7', '2026-11-17'],
      ['recraft/recraft-v4.1-flash-v2', '2026-11-13'],
      ['minimax/minimax-h3-image-highspeed', '2026-11-11'],
      ['minimax/minimax-h3-image', '2026-11-10'],
      ['meta/muse-image', '2026-08-26'],
    ])('dates the new image model %s by its OpenRouter creation date', (id, date) => {
      expect(modelDefinitionToBrowserOption(imageModel(id)).releaseDate).toBe(date);
    });

    it('recommends Nano Banana 3 at its native token rate, without inventing a per-image estimate', () => {
      const option = modelDefinitionToBrowserOption(imageModel('google/gemini-nano-banana-3'));
      expect(option.costLabel).not.toMatch(/≈/);
      expect(option.costDescription).toContain('$1.5/$30 per 1M image tokens (input/output)');
      expect(option.badges).toContainEqual({ label: 'recommended', tone: 'accent' });
    });

    it('prices FLUX 3.1 from its lowest listed tier and says so', () => {
      const option = modelDefinitionToBrowserOption(imageModel('black-forest-labs/flux-3-1-image'));
      expect(option.costLabel).toContain('$0.0075');
      expect(option.costLabel).toContain('@ 1K · low quality');
    });

    it('dates and recommends Gemini 4 Carbon for SVG at its current standard rate', () => {
      const option = svgModelToBrowserOption(svgModel('google/gemini-4-carbon'));
      expect(option.releaseDate).toBe('2026-11-10');
      expect(option.badges).toContainEqual({ label: 'recommended', tone: 'accent' });
      expect(svgModel('google/gemini-4-argon')).toMatchObject({ textPricing: { inputPer1M: 4, outputPer1M: 20 } });
    });
  });

  describe('December SVG additions', () => {
    it.each([
      ['openai/gpt-6.3-astra', 'OpenAI', '2026-12-11', '$8/$40', 'medium'],
      ['deepseek/deepseek-v4.1-flash-1214', 'DeepSeek', '2026-12-14', '$0.15/$0.6', 'high'],
      ['google/gemini-4-hydrogen', 'Google', '2026-11-12', '$1.5/$7.5', 'medium'],
      ['meta/muse-spark-1.3', 'Meta', '2026-09-02', '$1.25/$4.25', 'medium'],
    ])('shows %s as a reference-capable SVG code model with its standard rate', (id, provider, releaseDate, rate, effort) => {
      const option = svgModelToBrowserOption(svgModel(id));
      expect(option).toMatchObject({ provider, releaseDate, family: 'SVG code', costLabel: `${rate} per 1M` });
      expect(option.badges).toContainEqual({ label: 'image input' });
      expect(option.costDescription).toContain(`Reasons by default (${effort} effort)`);
    });

    it('moves the Astra recommendation while keeping 6.2 selectable', () => {
      const star = { label: 'recommended', tone: 'accent' };
      expect(svgModelToBrowserOption(svgModel('openai/gpt-6.3-astra')).badges).toContainEqual(star);
      expect(svgModelToBrowserOption(svgModel('openai/gpt-6.2-astra')).badges).not.toContainEqual(star);
    });

    it('qualifies the DeepSeek estimate with peak and provider pricing', () => {
      const option = svgModelToBrowserOption(svgModel('deepseek/deepseek-v4.1-flash-1214'));
      expect(option.costDescription).toContain('≈ $0.00255 per SVG');
      expect(option.costDescription).toMatch(/double during peak hours.*providers/);
    });
  });

  describe('labels and groups', () => {
    it('normalizes recommended labels before displaying or deriving model families', () => {
      const option = modelDefinitionToBrowserOption(imageModel('google/gemini-3.1-flash-image'));
      expect(option.label).toBe('Nano Banana 2 (Google: Gemini 3.1 Flash Image)');
      expect(option.family).toBe('Gemini');
      expect(option.provider).toBe('Google');
      expect(option.badges).toContainEqual({ label: 'recommended', tone: 'accent' });
    });

    it('derives families from the label after any "Vendor:" prefix', () => {
      expect(modelDefinitionToBrowserOption(imageModel('microsoft/mai-image-2.6')).family).toBe('MAI-Image');
      expect(modelDefinitionToBrowserOption(imageModel('minimax/minimax-h3-image')).family).toBe('MiniMax');
      expect(modelDefinitionToBrowserOption(imageModel('black-forest-labs/flux.2-max')).family).toBe('FLUX.2');
      expect(modelDefinitionToBrowserOption(imageModel('sourceful/riverflow-v2-pro')).family).toBe('Riverflow');
    });

    it('gives every curated model a strict release date and a narrative', () => {
      const options = [
        ...OPENROUTER_IMAGE_MODELS.map(modelDefinitionToBrowserOption),
        ...OPENROUTER_SVG_MODELS.map(svgModelToBrowserOption),
      ];
      expect(options.filter(option => !isCalendarDate(option.releaseDate)).map(option => option.id)).toEqual([]);
      expect(options.filter(option => !option.narrative).map(option => option.id)).toEqual([]);
    });

    it('keeps catalog ids unique', () => {
      const ids = [...OPENROUTER_IMAGE_MODELS, ...OPENROUTER_SVG_MODELS].map(model => model.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('SVG options', () => {
    it('prices native vector models per SVG and groups them as native SVG', () => {
      const option = svgModelToBrowserOption(svgModel('recraft/recraft-v4.1-pro-vector'));
      expect(option.costLabel).toBe('≈ $0.3 | SVG');
      expect(option.family).toBe('Native SVG');
      expect(option.provider).toBe('Recraft');
      expect(option.badges).toEqual([
        { label: 'recommended', tone: 'accent' },
        { label: 'native SVG' },
        { label: 'per SVG' },
      ]);
      expect(option.releaseDate).toBe('2026-05-13');
    });

    it('prices code models per 1M tokens and moves the 1k/4k estimate into the cost description', () => {
      const option = svgModelToBrowserOption(svgModel('anthropic/claude-fable-5.2'));
      expect(option.costLabel).toBe('$8/$40 per 1M');
      expect(option.costDescription).toBe(
        '≈ $0.168 per SVG at about 1k input and 4k output tokens. '
        + 'Reasons by default (high effort); reasoning tokens bill as output, so expect more.'
      );
      expect(option.family).toBe('SVG code');
      expect(option.badges).toEqual([
        { label: 'recommended', tone: 'accent' },
        { label: 'SVG code' },
        { label: 'per token' },
        { label: 'image input' },
      ]);
    });

    it('drops the reasoning caveat for models that only reason on request', () => {
      const option = svgModelToBrowserOption({
        kind: 'code',
        id: 'example/quiet-coder',
        displayName: 'Quiet coder',
        textPricing: { inputPer1M: 1, outputPer1M: 5 },
        acceptsImageInput: false,
        reasoning: { mandatory: false, defaultEffort: 'medium' },
      });
      expect(option.costDescription).toContain('≈ $0.021 per SVG');
      expect(option.costDescription).toContain('Longer or more detailed SVGs cost more.');
      expect(option.costDescription).not.toContain('Reasons by default');
      expect(option.badges).not.toContainEqual({ label: 'image input' });
    });

    it('groups every code model under "SVG code", whatever its vendor name says', () => {
      // Regression: a /gemini/ label regex grouped the Gemini text model as "Gemini Image".
      const codeModels = OPENROUTER_SVG_MODELS.filter(model => model.kind === 'code');
      expect(codeModels.length).toBeGreaterThan(0);
      expect(codeModels.map(svgModelToBrowserOption).map(option => option.family))
        .toEqual(codeModels.map(() => 'SVG code'));
      const native = OPENROUTER_SVG_MODELS.filter(model => model.kind === 'native-vector');
      expect(native.map(svgModelToBrowserOption).map(option => option.family))
        .toEqual(native.map(() => 'Native SVG'));
    });

    it('keeps an off-list SVG selection visible as a custom card', () => {
      const option = customSvgModelToBrowserOption('openai/gpt-5.6-sol');
      expect(option.label).toBe('Custom: openai/gpt-5.6-sol');
      expect(option.provider).toBe('OpenAI');
      expect(option.family).toBe('Custom');
      expect(option.costLabel).toBeUndefined();
    });
  });
});
