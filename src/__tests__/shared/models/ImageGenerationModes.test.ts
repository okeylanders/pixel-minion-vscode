/**
 * Route capabilities against recorded provider evidence.
 *
 * Adapted from frame-minion@40e7949
 * packages/core/src/__tests__/infrastructure/ai/clients/ImageGenerationModes.test.ts,
 * re-based on Pixel's provider fixtures (first captured 2026-11-12, re-captured 2026-12-09):
 *   - openrouter-image-chat-routes-2026-12-09.json: chat endpoint records for
 *     the conversational set and a free routing probe of every catalog id;
 *   - openrouter-image-endpoints-2026-12-09.json: each id's Image API
 *     endpoint records, intersected across endpoints.
 * When the catalog or a route changes, re-capture both (see the audit's
 * refresh procedure) rather than editing the expectations.
 */
import { imageRouteCapabilities, defaultImageMode, OPENROUTER_IMAGE_MODELS } from '../../../shared/models';
import chatRoutes from '../../fixtures/provider-contracts/openrouter-image-chat-routes-2026-12-09.json';
import endpoints from '../../fixtures/provider-contracts/openrouter-image-endpoints-2026-12-09.json';

type ProbeResult = 'chat-routable' | 'image-api-only';
const probe = chatRoutes.probe.results as Record<string, ProbeResult>;
type Price = { billable: string; unit: string; cost_usd: number; variant?: string };
type EndpointRecord = {
  endpointCount: number;
  referenceImages: { min: number; max: number } | null;
  aspectRatios: string[] | null;
  resolutions: string[] | null;
  supportsSeed: boolean;
  endpoints: Array<{ providerSlug: string; resolutions: string[] | null; pricing: Price[] }>;
};
const records = endpoints.models as Record<string, EndpointRecord>;
const catalogIds = OPENROUTER_IMAGE_MODELS.map(model => model.id);
const conversational = OPENROUTER_IMAGE_MODELS.filter(model => imageRouteCapabilities(model.id, 'conversation'));

describe('conversational routes', () => {
  it('only exposes curated models with a verified image-in/image-out chat route', () => {
    expect(conversational.map(model => model.id).sort()).toEqual([
      'google/gemini-2.5-flash-image',
      'google/gemini-3-pro-image',
      'google/gemini-3.1-flash-image',
      'google/gemini-3.1-flash-lite-image',
      'google/gemini-nano-banana-2.1',
      'google/gemini-nano-banana-3',
      'openai/gpt-5.4-image-2',
    ]);
    for (const model of conversational) {
      const record = chatRoutes.chatEndpoints.find(entry => entry.id === model.id);
      expect({ id: model.id, probe: probe[model.id] }).toEqual({ id: model.id, probe: 'chat-routable' });
      expect(record?.architecture.input_modalities).toContain('image');
      expect(record?.architecture.output_modalities).toEqual(expect.arrayContaining(['image', 'text']));
      // gpt-5.4-image-2's only endpoint reports status -5 (meaning undocumented,
      // audit O8); the probe still routes it, so a record need not be status 0.
      expect(record?.endpoints.length).toBeGreaterThan(0);
    }
  });

  it.each(['google/gemini-3.1-flash-image', 'google/gemini-3-pro-image'])(
    'keeps both modes on %s and removes its expiring preview from Conversation', stable => {
      expect(imageRouteCapabilities(stable, 'conversation')?.transport).toBe('chat-completions');
      expect(imageRouteCapabilities(stable, 'edit')?.transport).toBe('images');
      expect(imageRouteCapabilities(`${stable}-preview`, 'conversation')).toBeUndefined();
    },
  );

  it('offers Muse only in Single Shot: OpenRouter rejects it on chat but now lists an Image API endpoint', () => {
    expect(probe['meta/muse-image']).toBe('image-api-only');
    expect(records['meta/muse-image'].endpointCount).toBe(1);
    expect(catalogIds).toContain('meta/muse-image');
    expect(imageRouteCapabilities('meta/muse-image', 'edit')?.transport).toBe('images');
    expect(imageRouteCapabilities('meta/muse-image', 'conversation')).toBeUndefined();
  });

  it('lists no id OpenRouter has delisted, and records why each one left', () => {
    const delisted = Object.keys(chatRoutes.delisted);
    expect(delisted.sort()).toEqual([...endpoints.delisted].sort());
    expect(catalogIds.filter(id => delisted.includes(id))).toEqual([]);
    for (const id of delisted) expect(records[id]).toBeUndefined();
  });

  it('chooses Conversation for a new thread only where the route is verified', () => {
    for (const id of catalogIds) {
      expect({ id, mode: defaultImageMode(id) })
        .toEqual({ id, mode: conversational.some(model => model.id === id) ? 'conversation' : 'edit' });
    }
    expect(defaultImageMode('vendor/custom')).toBe('edit');
  });

  it('does not infer a Conversation route from a variant or differently cased base id', () => {
    for (const model of conversational) {
      for (const id of [`${model.id}:nitro`, `${model.id}:floor`, model.id.toUpperCase()]) {
        expect({ id, capabilities: imageRouteCapabilities(id, 'conversation'), mode: defaultImageMode(id) })
          .toEqual({ id, capabilities: undefined, mode: 'edit' });
      }
    }
  });
});

describe('transport guard', () => {
  it('has probe evidence for every catalog id (re-probe when a row is added)', () => {
    expect(catalogIds.filter(id => !(id in probe))).toEqual([]);
  });

  it.each(catalogIds.filter(id => probe[id] === 'image-api-only'))(
    'sends chat-blocked %s only to /images, never to /chat/completions', id => {
      expect(imageRouteCapabilities(id, 'edit')?.transport).toBe('images');
      expect(imageRouteCapabilities(id, 'conversation')).toBeUndefined();
    },
  );

  it.each(catalogIds)('routes %s over chat only through the verified conversational set', id => {
    for (const mode of ['edit', 'conversation'] as const) {
      if (imageRouteCapabilities(id, mode)?.transport !== 'chat-completions') continue;
      expect({ id, mode, probe: probe[id], verified: conversational.some(model => model.id === id) })
        .toEqual({ id, mode, probe: 'chat-routable', verified: true });
    }
    // Single Shot never uses chat for a curated row.
    expect(imageRouteCapabilities(id, 'edit')?.transport).toBe('images');
  });
});

describe('Single Shot capabilities', () => {
  it('keeps curated constraints for variants and case differences instead of treating them as unknown models', () => {
    for (const model of OPENROUTER_IMAGE_MODELS) {
      for (const id of [`${model.id}:nitro`, `${model.id.toUpperCase()}:floor`, model.id.toUpperCase()]) {
        expect({ id, capabilities: imageRouteCapabilities(id, 'edit') })
          .toEqual({ id, capabilities: imageRouteCapabilities(model.id, 'edit') });
      }
    }
  });

  it('keeps every catalog model eligible for Single Shot and omits unverified chat size tiers', () => {
    expect(OPENROUTER_IMAGE_MODELS.every(model => imageRouteCapabilities(model.id, 'edit'))).toBe(true);
    expect(imageRouteCapabilities('google/gemini-3.1-flash-image', 'conversation')?.supportedResolutions).toEqual(['1K', '2K', '4K']);
    expect(imageRouteCapabilities('google/gemini-3.1-flash-image', 'edit')?.supportedResolutions).toContain('512');
    expect(imageRouteCapabilities('openai/gpt-5.4-image-2', 'conversation')?.supportedResolutions).toEqual([]);
  });

  it('exposes audited reference and size controls for the Image API rows', () => {
    expect(imageRouteCapabilities('black-forest-labs/flux-3-image', 'edit')).toMatchObject({
      transport: 'images', referenceImages: { min: 0, max: 10 },
      supportedResolutions: ['768', '1K', '1.5K', '2K', '4K'], supportsSeed: false,
    });
    expect(imageRouteCapabilities('black-forest-labs/flux-3-image-klein', 'edit')?.supportsSeed).toBe(true);
    expect(imageRouteCapabilities('recraft/recraft-v4.1-flash', 'edit')?.referenceImages).toEqual({ min: 0, max: 0 });
    expect(imageRouteCapabilities('krea/k3-edit', 'edit')?.referenceImages).toEqual({ min: 1, max: 8 });
    expect(imageRouteCapabilities('recraft/recraft-v4-styles-pro', 'edit')).toMatchObject({
      referenceImages: { min: 1, max: 10 },
      referenceMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
      referenceRole: 'style',
    });
    expect(imageRouteCapabilities('sourceful/riverflow-v2.6-pro', 'edit')?.maxRequestBytes).toBe(4.5 * 1024 * 1024);
    expect(imageRouteCapabilities('google/gemini-3-pro-image', 'conversation')?.maxRequestBytes).toBeUndefined();
    expect(imageRouteCapabilities('krea/k3-edit', 'edit')?.supportedAspectRatios).toEqual(['1:1', '2:3', '3:2', '4:3', '4:5', '9:16', '16:9']);
    expect(imageRouteCapabilities('black-forest-labs/flux-3-1-image', 'edit')?.supportedResolutions)
      .toEqual(['1K', '1.5K', '2K', '2.5K', '3.5K', '4K']);
  });

  it('gives a custom id permissive Single Shot with automatic dimensions, and no Conversation', () => {
    expect(imageRouteCapabilities('vendor/custom', 'edit')).toEqual({
      transport: 'images', supportedAspectRatios: ['auto'], supportedResolutions: [], supportsSeed: true,
    });
    expect(imageRouteCapabilities('vendor/custom', 'conversation')).toBeUndefined();
    expect(imageRouteCapabilities('  ', 'edit')).toBeUndefined();
  });

  it('bounds Conversation references by the model’s audited limits (Pixel delta)', () => {
    expect(imageRouteCapabilities('google/gemini-2.5-flash-image', 'conversation')?.referenceImages).toEqual({ min: 0, max: 3 });
  });
});

describe('catalog capabilities match the Image API endpoint records', () => {
  /**
   * Documented exceptions to "a capability counts only when every endpoint
   * advertises it". Each is a deliberate catalog choice, not drift.
   */
  // Empty since 2026-12-09: Gemini 3 Pro Image's vertex/global endpoint now lists 4K too (audit O4 closed).
  const RESOLUTION_UNION: Record<string, string> = {};
  /**
   * Rows priced from one named endpoint because another endpoint's pricing has a different shape.
   * AkashML (new for FLUX.2 Klein 4B by 2026-12-09) bills $0.014 per image plus $0.001 per megapixel;
   * the catalog's per-megapixel rate is Black Forest Labs' own.
   */
  const PRICING_ENDPOINT: Record<string, string> = {
    'black-forest-labs/flux.2-klein-4b': 'black-forest-labs',
  };
  /** Prices are the standard tier: a `…/flex` endpoint's discounted rate is not the catalog's. */
  const standardPricing = (id: string, record: EndpointRecord) =>
    record.endpoints
      .filter(endpoint => !endpoint.providerSlug.endsWith('/flex'))
      .filter(endpoint => !PRICING_ENDPOINT[id] || endpoint.providerSlug === PRICING_ENDPOINT[id])
      .flatMap(endpoint => endpoint.pricing);
  const lowest = (id: string, record: EndpointRecord, billable: string[], unit: string) => {
    const costs = standardPricing(id, record)
      .filter(entry => billable.includes(entry.billable) && entry.unit === unit)
      .map(entry => (unit === 'token' ? entry.cost_usd * 1e6 : entry.cost_usd));
    return costs.length ? Math.min(...costs) : undefined;
  };

  it.each(OPENROUTER_IMAGE_MODELS)('$id', model => {
    const record = records[model.id];
    expect(record).toBeDefined();
    expect({ refs: model.referenceImages }).toEqual({ refs: record.referenceImages });
    expect([...(model.supportedAspectRatios ?? [])].sort()).toEqual([...(record.aspectRatios ?? [])].sort());
    if (RESOLUTION_UNION[model.id]) {
      const union = new Set(record.endpoints.flatMap(endpoint => endpoint.resolutions ?? []));
      expect(model.supportedResolutions?.every(tier => union.has(tier))).toBe(true);
    } else {
      expect({ resolutions: model.supportedResolutions ?? null }).toEqual({ resolutions: record.resolutions });
    }
    expect({ seed: model.supportsSeed !== false }).toEqual({ seed: record.supportsSeed });

    const unit = { image: 'image', megapixel: 'megapixel', 'image-token': 'token' }[model.imagePricing!.unit];
    expect(model.imagePricing!.output).toBeCloseTo(lowest(model.id, record, ['output_image'], unit)!, 9);
    const input = lowest(model.id, record, ['input_image', 'input_reference'], unit);
    if (model.imagePricing!.input !== undefined && input !== undefined) {
      expect(model.imagePricing!.input).toBeCloseTo(input, 9);
    }
  });
});
