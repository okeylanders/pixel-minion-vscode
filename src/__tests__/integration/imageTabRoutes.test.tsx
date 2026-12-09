/** @jest-environment jsdom */
/**
 * Image tab end to end: the real App, its hooks and views, wired to the real
 * MessageHandler, ImageGenerationHandler, ImageOrchestrator,
 * OpenRouterImageClient and transcript store. Only `fetch`, VS Code settings,
 * secret storage, the balance service and the file system are stubbed, so
 * every assertion is about what the user sees and what would reach
 * OpenRouter.
 *
 * The capability-gating cases follow the PR #14 review (F-01): a prompt-only
 * first turn, attached references, a model switch with references attached,
 * and a first turn followed by a refinement, each checked in the UI and at
 * the host.
 */
import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import * as vscode from 'vscode';
import { App } from '../../presentation/webview/App';
import { MessageHandler } from '../../application/handlers/MessageHandler';
import { FileImageConversationStore } from '../../infrastructure/ai/orchestration/ImageConversationStore';
import { ImageOrchestrator } from '../../infrastructure/ai/orchestration/ImageOrchestrator';
import { OpenRouterImageClient } from '../../infrastructure/ai/clients/OpenRouterImageClient';
import { MessageEnvelope, MessageType, OpenRouterBalancePayload, createEnvelope } from '@messages';
import { memoryGlobalStorage } from '../helpers/memoryGlobalStorage';
import { defaultImageMode, imageModeLabel } from '../../shared/models';
import { __resetOverlayStateForTests } from '../../presentation/webview/hooks/useOverlayDismiss';

const PNG_1PX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const signedAssistant = {
  role: 'assistant',
  content: [{ type: 'text', text: 'A blue knight' }],
  images: [{ image_url: { url: `data:image/png;base64,${PNG_1PX}` }, thought_signature: 'opaque' }],
};

// ── Host side ────────────────────────────────────────────────────────────────
const logger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() };
const secrets = {
  getApiKey: jest.fn(async () => 'test-key'),
  hasApiKey: jest.fn(async () => true),
  onDidChange: jest.fn(() => ({ dispose: jest.fn() })),
};
const BALANCE: OpenRouterBalancePayload = { status: 'ok', creditsStatus: 'ok', accountEpoch: 0, fetchedAt: 1 };
const balances = {
  getBalance: jest.fn(async () => BALANCE),
  invalidate: jest.fn(),
  accountEpoch: jest.fn(() => 0),
  scheduleRefresh: jest.fn(),
  addRefreshListener: jest.fn(() => () => undefined),
};
let settingsValues: Record<string, unknown> = {};
const mockConfig = {
  get: jest.fn((key: string, fallback?: unknown) => settingsValues[key] ?? fallback),
  inspect: jest.fn(() => ({})),
  update: jest.fn(async (key: string, value: unknown) => { settingsValues[key] = value; }),
};

let storage = memoryGlobalStorage();
let host: MessageHandler;
const toWebview: MessageEnvelope[] = [];
/** A fresh extension host: a new orchestrator (empty memory) over the same storage. */
function startHost(): void {
  host?.dispose();
  const orchestrator = new ImageOrchestrator(logger as never, new FileImageConversationStore(storage.storage));
  orchestrator.setClient(new OpenRouterImageClient(secrets as never, logger as never));
  host = new MessageHandler(
    (message) => {
      toWebview.push(message);
      act(() => { window.dispatchEvent(new MessageEvent('message', { data: message })); });
    },
    secrets as never,
    logger as never,
    balances as never,
    orchestrator
  );
}

// ── Webview side: the vscode API forwards to the host ───────────────────────
const fromWebview: MessageEnvelope[] = [];
const mockApi = {
  postMessage: (message: MessageEnvelope) => {
    fromWebview.push(message);
    void host.handleMessage(message);
  },
  getState: () => undefined,
  setState: jest.fn(),
};
jest.mock('../../presentation/webview/hooks/useVSCodeApi', () => ({ useVSCodeApi: () => mockApi }));

// ── OpenRouter ───────────────────────────────────────────────────────────────
const mockFetch = jest.fn();
const providerCalls = () => mockFetch.mock.calls.filter(([url]) => /\/(images|chat\/completions)$/.test(String(url)));
const lastBody = () => JSON.parse(providerCalls()[providerCalls().length - 1][1].body);
const lastUrl = () => String(providerCalls()[providerCalls().length - 1][0]);

beforeEach(() => {
  jest.clearAllMocks();
  toWebview.length = 0;
  fromWebview.length = 0;
  settingsValues = {};
  storage = memoryGlobalStorage();
  (vscode.workspace.getConfiguration as jest.Mock).mockReturnValue(mockConfig);
  global.fetch = mockFetch as unknown as typeof fetch;
  mockFetch.mockReset().mockImplementation(async (url: string) => ({
    ok: true,
    json: async () => (String(url).endsWith('/chat/completions')
      ? { choices: [{ message: signedAssistant }], usage: { prompt_tokens: 1, completion_tokens: 1, cost: 0.03 } }
      : { data: [{ b64_json: PNG_1PX, media_type: 'image/png' }], usage: { cost: 0.01 } }),
  }));
  startHost();
});
afterEach(() => {
  host.dispose();
  __resetOverlayStateForTests();
});

// ── UI helpers ───────────────────────────────────────────────────────────────
const promptBox = () => screen.getByPlaceholderText('Describe the image you want to generate...');
const generateButton = () => screen.getByRole('button', { name: /⚡ (Generate|Start Conversation)/ }) as HTMLButtonElement;
const addReferenceButton = () => screen.getByRole('button', { name: /Add Reference Image/ }) as HTMLButtonElement;
const warnings = () => screen.queryAllByRole('status').map(element => element.textContent);
/** What assistive tech reads as the button's description (its aria-describedby targets). */
const description = (element: HTMLElement) => (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
  .map(id => document.getElementById(id)?.textContent ?? '').join(' ').trim();

/** The mode the toggle shows as selected (its label). */
const selectedMode = () => within(screen.getByRole('group', { name: 'Image generation mode' }))
  .getAllByRole('button').find(button => button.getAttribute('aria-pressed') === 'true')?.textContent;

/**
 * A fresh install with `model` configured in Settings. Until the user picks
 * a mode it follows the configured model (Frame's default rule), not the
 * placeholder the webview starts with, so every caller also witnesses that.
 * Then switch to `mode`, if given.
 */
async function renderImageTab(model: string, mode?: 'conversation' | 'edit') {
  settingsValues.imageModel = model;
  const view = render(<App />);
  // Settings arrive from the host and select the model.
  await waitFor(() => expect(toWebview.some(message =>
    message.type === MessageType.SETTINGS_DATA && (message.payload as { imageModel?: string }).imageModel === model)).toBe(true));
  expect(selectedMode()).toBe(imageModeLabel(defaultImageMode(model)));
  if (mode) fireEvent.click(screen.getByRole('button', { name: imageModeLabel(mode) }));
  return view;
}

async function pickModel(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name: /Current model:/ }));
  const browser = await screen.findByRole('dialog', { name: /browser/ });
  fireEvent.click(within(browser).getByRole('button', { name }));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: /browser/ })).toBeNull());
}

async function attachPng(container: HTMLElement, count = 1) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  const before = container.querySelectorAll('.thumbnail').length;
  const files = Array.from({ length: count }, (_, index) =>
    new File([Buffer.from(PNG_1PX, 'base64')], `ref-${index}.png`, { type: 'image/png' }));
  fireEvent.change(input, { target: { files } });
  await waitFor(() => expect(container.querySelectorAll('.thumbnail').length).toBe(before + count));
}

const SVG_MARKUP = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><rect width="4" height="4"/></svg>';
async function attachSvg(container: HTMLElement) {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  const before = container.querySelectorAll('.thumbnail').length;
  fireEvent.change(input, { target: { files: [new File([SVG_MARKUP], 'logo.svg', { type: 'image/svg+xml' })] } });
  await waitFor(() => expect(container.querySelectorAll('.thumbnail').length).toBe(before + 1));
}

async function generate(text: string) {
  fireEvent.change(promptBox(), { target: { value: text } });
  const before = providerCalls().length;
  fireEvent.click(generateButton());
  await waitFor(() => expect(providerCalls().length).toBe(before + 1));
  await screen.findAllByRole('img', { name: text });
}

/** Send a request the UI would never send, straight through the real host. */
async function sendRaw(type: MessageType, payload: object) {
  const message = createEnvelope(type, 'webview.imageGeneration', payload, `image-raw-${Math.random()}`);
  await host.handleMessage(message);
  return toWebview.filter(reply => reply.correlationId === message.correlationId);
}

describe('the mode a fresh install opens in (review P4-m1)', () => {
  it('follows the configured default model once Settings arrive, not the placeholder', async () => {
    // The webview starts on useSettings' placeholder (a Conversation model);
    // the configured default is Single-Shot-only.
    await renderImageTab('recraft/recraft-v4.1');
    expect(selectedMode()).toBe('Single Shot');
    fireEvent.change(promptBox(), { target: { value: 'A poster' } });
    expect(generateButton().disabled).toBe(false);
    await generate('A poster');
    expect(lastUrl()).toBe('https://openrouter.ai/api/v1/images');
  });

  it('stays where the user put it when the default model changes later', async () => {
    await renderImageTab('google/gemini-3.1-flash-image', 'edit');
    // The Settings overlay changes the default to a Conversation model: the toggle is the user's now.
    act(() => { window.dispatchEvent(new MessageEvent('message', { data: createEnvelope(MessageType.SETTINGS_DATA, 'extension.settings',
      { ...(toWebview.filter(message => message.type === MessageType.SETTINGS_DATA).pop()!.payload as object), imageModel: 'google/gemini-3-pro-image' }) })); });
    expect(screen.getByRole('button', { name: /Current model: Nano Banana Pro/ })).toBeTruthy();
    expect(selectedMode()).toBe('Single Shot');
  });
});

describe('capability gating (PR #14 F-01)', () => {
  it('prompt-only first turn: a text-only model generates with no references; a reference-only model waits for one', async () => {
    const { container } = await renderImageTab('recraft/recraft-v4.1-flash', 'edit');
    // No raster reference slot: the button offers SVG text context only.
    expect(screen.queryByRole('button', { name: /Add Reference Image/ })).toBeNull();
    expect((screen.getByRole('button', { name: /Add SVG Context/ }) as HTMLButtonElement).disabled).toBe(false);
    expect((container.querySelector('input[type="file"]') as HTMLInputElement).accept).toBe('image/svg+xml');
    expect(screen.getByText(/This model accepts text prompts only/)).toBeTruthy();
    await generate('A poster');
    expect(lastUrl()).toBe('https://openrouter.ai/api/v1/images');
    expect(lastBody()).toEqual({ model: 'recraft/recraft-v4.1-flash', prompt: 'A poster', aspect_ratio: '1:1' });

    await pickModel('Krea K3 Edit');
    fireEvent.change(promptBox(), { target: { value: 'Make it night' } });
    expect(generateButton().disabled).toBe(true);
    expect(warnings()).toContain('This model needs at least 1 reference image. Add one to generate.');
    await attachPng(container);
    expect(generateButton().disabled).toBe(false);
    await generate('Make it night');
    expect(lastBody().input_references).toHaveLength(1);
    expect(lastBody().model).toBe('krea/k3-edit');
  });

  it('SVG context takes no reference slot: it goes in the prompt, on a text-only model and beside a full raster slot', async () => {
    const { container } = await renderImageTab('recraft/recraft-v4.1-flash', 'edit');
    await attachSvg(container);
    expect(screen.getByRole('img', { name: 'SVG text context' })).toBeTruthy();
    fireEvent.change(promptBox(), { target: { value: 'A poster' } });
    expect(generateButton().disabled).toBe(false);
    fireEvent.click(generateButton());
    await waitFor(() => expect(providerCalls()).toHaveLength(1));
    expect(lastBody()).toEqual({ model: 'recraft/recraft-v4.1-flash', prompt: `A poster\n\nReference SVG:\n${SVG_MARKUP}`, aspect_ratio: '1:1' });
    await screen.findAllByRole('img', { name: 'A poster' });

    // One raster slot (Recraft V4.1): the SVG leaves it free for a PNG.
    await pickModel('Recraft V4.1');
    expect(addReferenceButton().textContent).toBe('+ Add Reference Image');
    await attachPng(container);
    expect(screen.getByRole('button', { name: /Add SVG Context \(1\/1\)/ })).toBeTruthy();
    expect(generateButton().disabled).toBe(false);
    fireEvent.click(generateButton());
    await waitFor(() => expect(providerCalls()).toHaveLength(2));
    expect(lastBody()).toMatchObject({
      model: 'recraft/recraft-v4.1', prompt: `A poster\n\nReference SVG:\n${SVG_MARKUP}`,
      input_references: [{ type: 'image_url', image_url: { url: `data:image/png;base64,${PNG_1PX}` } }],
    });
  });

  it('tells assistive tech why Generate is disabled', async () => {
    const { container } = await renderImageTab('recraft/recraft-v4.1', 'edit');
    // Nothing typed yet: no warning on screen, but the button says what's missing.
    expect(generateButton().disabled).toBe(true);
    expect(description(generateButton())).toBe('Enter a prompt to generate.');
    fireEvent.change(promptBox(), { target: { value: 'Make it night' } });
    expect(generateButton().disabled).toBe(false);
    expect(description(generateButton())).toBe('');

    // A blocking reference issue is both the visible warning and the description.
    await pickModel('Krea K3 Edit');
    expect(generateButton().disabled).toBe(true);
    expect(warnings()).toContain('This model needs at least 1 reference image. Add one to generate.');
    expect(description(generateButton())).toBe('This model needs at least 1 reference image. Add one to generate.');

    await attachPng(container);
    expect(generateButton().disabled).toBe(false);
    expect(description(generateButton())).toBe('');
  });

  it('attached references: the host refuses references to a text-only model even when the UI is bypassed', async () => {
    await renderImageTab('recraft/recraft-v4.1-flash', 'edit');
    const before = providerCalls().length;
    const replies = await sendRaw(MessageType.IMAGE_GENERATION_REQUEST, {
      mode: 'edit', model: 'recraft/recraft-v4.1-flash', aspectRatio: '1:1', prompt: 'A poster',
      referenceImages: [`data:image/png;base64,${PNG_1PX}`],
    });
    expect(replies.find(reply => reply.type === MessageType.ERROR)?.payload).toMatchObject({
      message: 'This model accepts 0 reference images; received 1.',
    });
    expect(providerCalls()).toHaveLength(before);
  });

  it('model switch with references attached: Generate is blocked until the attachments fit the new model', async () => {
    const { container } = await renderImageTab('google/gemini-3.1-flash-image', 'edit');
    await attachPng(container, 2);
    fireEvent.change(promptBox(), { target: { value: 'A knight' } });
    expect(generateButton().disabled).toBe(false);

    await pickModel('Recraft V4.1 Flash');
    expect(generateButton().disabled).toBe(true);
    expect(warnings()).toContain('This model accepts text prompts only. Remove the reference images to generate.');

    await pickModel('Recraft V4.1');
    expect(generateButton().disabled).toBe(true);
    expect(warnings()).toContain('This model accepts 0–1 reference images; 2 attached. Remove 1 to generate.');
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove image' })[0]);
    expect(generateButton().disabled).toBe(false);

    const before = providerCalls().length;
    fireEvent.click(generateButton());
    await waitFor(() => expect(providerCalls()).toHaveLength(before + 1));
    expect(lastBody()).toMatchObject({ model: 'recraft/recraft-v4.1', input_references: [expect.any(Object)] });
  });

  it('first turn to refinement: a text-only thread offers no Refine, and the host refuses a forced follow-up', async () => {
    await renderImageTab('recraft/recraft-v4.1-flash', 'edit');
    await generate('A poster');
    expect(screen.getByText('This model generates from text only. Start a new generation above to make another image.')).toBeTruthy();
    expect(screen.queryByPlaceholderText(/latest image|Continue the conversation/)).toBeNull();

    const response = toWebview.find(message => message.type === MessageType.IMAGE_GENERATION_RESPONSE)!;
    const { conversationId } = response.payload as { conversationId: string };
    const before = providerCalls().length;
    const replies = await sendRaw(MessageType.IMAGE_GENERATION_CONTINUE, {
      mode: 'edit', model: 'recraft/recraft-v4.1-flash', aspectRatio: '1:1', resolution: 'auto', prompt: 'Make it red', conversationId,
    });
    expect(replies.find(reply => reply.type === MessageType.ERROR)?.payload).toMatchObject({
      message: 'This model accepts 0 reference images; received 1.',
    });
    expect(providerCalls()).toHaveLength(before);
  });

  it('a Single Shot refinement sends only the latest image and the new prompt', async () => {
    await renderImageTab('recraft/recraft-v4.1', 'edit');
    await generate('A blue knight');
    const refine = screen.getByPlaceholderText('Write a prompt using the latest image...');
    fireEvent.change(refine, { target: { value: 'Make it red' } });
    fireEvent.keyDown(refine, { key: 'Enter' });
    await waitFor(() => expect(providerCalls()).toHaveLength(2));
    expect(lastUrl()).toBe('https://openrouter.ai/api/v1/images');
    expect(lastBody()).toEqual({
      model: 'recraft/recraft-v4.1', prompt: 'Make it red', aspect_ratio: '1:1',
      input_references: [{ type: 'image_url', image_url: { url: `data:image/png;base64,${PNG_1PX}` } }],
    });
    // The follow-up carries the latest images and a turn count, not the display history.
    const sent = fromWebview.filter(message => message.type === MessageType.IMAGE_GENERATION_CONTINUE);
    expect(sent).toHaveLength(1);
    expect(sent[0].payload).toMatchObject({ turnCount: 1, latestImages: [{ data: `data:image/png;base64,${PNG_1PX}` }] });
    expect(sent[0].payload).not.toHaveProperty('history');
  });
});

describe('Single Shot restart recovery', () => {
  // A second PNG (same signature, different bytes) so the turns can be told apart.
  const PNG_B = PNG_1PX.replace('DUlEQVR4', 'DUlEQVR5');

  async function refine(text: string) {
    const box = screen.getByPlaceholderText('Write a prompt using the latest image...');
    const before = providerCalls().length;
    fireEvent.change(box, { target: { value: text } });
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(providerCalls()).toHaveLength(before + 1));
    await screen.findAllByRole('img', { name: text });
  }

  it('continues after the extension host restarts, from the latest image alone', async () => {
    await renderImageTab('recraft/recraft-v4.1', 'edit');
    await generate('A blue knight');
    mockFetch.mockImplementationOnce(async () => ({ ok: true, json: async () => ({ data: [{ b64_json: PNG_B, media_type: 'image/png' }] }) }));
    await refine('Make it red');

    startHost();
    await refine('Add a moon');
    expect(lastBody().input_references).toEqual([{ type: 'image_url', image_url: { url: `data:image/png;base64,${PNG_B}` } }]);
    const sent = fromWebview.filter(message => message.type === MessageType.IMAGE_GENERATION_CONTINUE).pop()!;
    expect(sent.payload).toMatchObject({ mode: 'edit', turnCount: 2, latestImages: [{ data: `data:image/png;base64,${PNG_B}` }] });
    const answer = toWebview.filter(message => message.type === MessageType.IMAGE_GENERATION_RESPONSE).pop()!;
    expect(answer.payload).toMatchObject({ turnNumber: 3 });
  });
});

describe('controls follow the selected model', () => {
  it('dispatches Seedream 5.5 and MAI-Image 2.7 Flash with their Single Shot controls', async () => {
    await renderImageTab('bytedance-seed/seedream-5-5');
    expect(selectedMode()).toBe('Single Shot');
    fireEvent.change(screen.getByLabelText('Resolution'), { target: { value: '1.5K' } });
    fireEvent.change(screen.getByLabelText('Seed'), { target: { value: '42' } });
    await generate('A lighthouse');
    expect(lastUrl()).toMatch(/\/images$/);
    expect(lastBody()).toMatchObject({ model: 'bytedance-seed/seedream-5-5', resolution: '1.5K', seed: 42 });

    await pickModel(/MAI-Image 2\.7 Flash/);
    expect(screen.queryByLabelText('Resolution')).toBeNull();
    expect(screen.queryByLabelText('Seed')).toBeNull();
    await generate('A poster');
    expect(lastUrl()).toMatch(/\/images$/);
    expect(lastBody()).toMatchObject({ model: 'microsoft/mai-image-2.7-flash', prompt: 'A poster' });
    expect(lastBody()).not.toHaveProperty('resolution');
    expect(lastBody()).not.toHaveProperty('seed');
  });

  it('shows seed, resolution and ratio controls only where the route takes them', async () => {
    await renderImageTab('google/gemini-3.1-flash-image');
    // Conversation route: chat lists seed; K tiers only (no 512).
    expect(screen.getByLabelText('Seed')).toBeTruthy();
    const resolution = screen.getByLabelText('Resolution') as HTMLSelectElement;
    expect(Array.from(resolution.options).map(option => option.value)).toEqual(['auto', '1K', '2K', '4K']);
    // Its Single Shot route lists no seed but adds the 512 tier.
    fireEvent.click(screen.getByRole('button', { name: 'Single Shot' }));
    expect(screen.queryByLabelText('Seed')).toBeNull();
    expect(Array.from((screen.getByLabelText('Resolution') as HTMLSelectElement).options).map(option => option.value))
      .toEqual(['auto', '512', '1K', '2K', '4K']);

    await pickModel('Recraft V4.1');
    expect(screen.queryByLabelText('Seed')).toBeNull();
    expect(screen.queryByLabelText('Resolution')).toBeNull();
    const ratio = screen.getByLabelText('Aspect Ratio') as HTMLSelectElement;
    expect(Array.from(ratio.options).map(option => option.value))
      .toEqual(['1:1', '2:1', '1:2', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16', 'auto']);
    expect(ratio.options[11].textContent).toBe('Auto (model chooses)');

    await pickModel('FLUX.3 Image Klein');
    expect(screen.getByLabelText('Seed')).toBeTruthy();
    expect(Array.from((screen.getByLabelText('Resolution') as HTMLSelectElement).options).map(option => option.value))
      .toEqual(['auto', '768', '1K', '1.5K', '2K', '4K']);
  });

  it('sends the chosen ratio, tier and seed, and hides the seed chip where none was sent', async () => {
    await renderImageTab('black-forest-labs/flux-3-image-klein', 'edit');
    fireEvent.change(screen.getByLabelText('Aspect Ratio'), { target: { value: '7:5' } });
    fireEvent.change(screen.getByLabelText('Resolution'), { target: { value: '768' } });
    fireEvent.change(screen.getByLabelText('Seed'), { target: { value: '42' } });
    await generate('A lighthouse');
    expect(lastBody()).toEqual({ model: 'black-forest-labs/flux-3-image-klein', prompt: 'A lighthouse', seed: 42, aspect_ratio: '7:5', resolution: '768' });
    expect(screen.getByRole('button', { name: /42/ })).toBeTruthy();

    await pickModel('Recraft V4.1');
    await generate('A poster');
    expect(lastBody()).not.toHaveProperty('seed');
    // The new result's card has no seed chip (the first thread, now under Earlier threads, keeps its 42).
    const card = screen.getAllByRole('img', { name: 'A poster' })[0].closest('.image-card') as HTMLElement;
    expect(card.querySelector('.image-card-seed')).toBeNull();
  });
});

describe('Conversation restart recovery', () => {
  it('continues a Conversation after the extension host restarts, from the saved transcript', async () => {
    await renderImageTab('google/gemini-3-pro-image');
    await generate('Keep the knight blue');
    expect(lastUrl()).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(storage.files.size).toBe(1);

    // A new host (new orchestrator, empty memory) over the same global storage.
    startHost();
    const refine = screen.getByPlaceholderText('Continue the conversation...');
    fireEvent.change(refine, { target: { value: 'Add a tree' } });
    fireEvent.keyDown(refine, { key: 'Enter' });
    await waitFor(() => expect(providerCalls()).toHaveLength(2));
    const body = lastBody();
    expect(body.messages).toHaveLength(3);
    expect(body.messages[1]).toEqual(signedAssistant);
    expect(body.messages[2].content[0]).toEqual({ type: 'text', text: 'Add a tree' });
    await waitFor(() => expect(screen.getAllByText('Add a tree').length).toBeGreaterThan(0));
  });

  it('says so, without a provider call, when the transcript is gone', async () => {
    await renderImageTab('google/gemini-3-pro-image');
    await generate('Keep the knight blue');
    storage.files.clear();
    startHost();
    const refine = screen.getByPlaceholderText('Continue the conversation...');
    fireEvent.change(refine, { target: { value: 'Add a tree' } });
    fireEvent.keyDown(refine, { key: 'Enter' });
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', expect.stringContaining('transcript is unavailable'));
    expect(providerCalls()).toHaveLength(1);
  });

  it('releases the old thread’s transcript when Generate starts a new one', async () => {
    await renderImageTab('google/gemini-3-pro-image');
    await generate('Keep the knight blue');
    const [file] = [...storage.files.keys()];
    await generate('A different knight');
    await waitFor(() => expect(JSON.parse(Buffer.from(storage.files.get(file)!).toString('utf8'))).toEqual({ version: 1, deleted: true }));
  });
});

describe('Earlier threads on the host (review P4-n3)', () => {
  it('archiving tombstones the transcript once; Delete thread clears again without writing', async () => {
    await renderImageTab('google/gemini-3-pro-image');
    await generate('Keep the knight blue');
    const [file] = [...storage.files.keys()];
    // A mode switch archives the thread and releases it on the host.
    fireEvent.click(screen.getByRole('button', { name: 'Single Shot' }));
    await waitFor(() => expect(JSON.parse(Buffer.from(storage.files.get(file)!).toString('utf8'))).toEqual({ version: 1, deleted: true }));
    const writes = storage.storage.write.mock.calls.length;

    // Delete posts the clear again (idempotent): the tombstone is final, so nothing is written.
    const clears = () => fromWebview.filter(message => message.type === MessageType.IMAGE_GENERATION_CLEAR).length;
    fireEvent.click(screen.getByRole('button', { name: 'Delete thread' }));
    await waitFor(() => expect(clears()).toBe(2));
    await act(async () => { await Promise.resolve(); });
    expect(storage.storage.write.mock.calls.length).toBe(writes);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('Earlier threads')).toBeNull();
  });

  it('Delete of a Single Shot thread (no transcript) writes nothing', async () => {
    await renderImageTab('recraft/recraft-v4.1');
    await generate('A poster');
    fireEvent.click(screen.getByRole('button', { name: 'Start a single shot from this image' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete thread' }));
    await waitFor(() => expect(fromWebview.filter(message => message.type === MessageType.IMAGE_GENERATION_CLEAR)).toHaveLength(2));
    await act(async () => { await Promise.resolve(); });
    expect(storage.storage.write).not.toHaveBeenCalled();
    expect(storage.files.size).toBe(0);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('empty state', () => {
  it('names the next step for each mode and for a text-only model', async () => {
    const { unmount } = await renderImageTab('google/gemini-3-pro-image');
    expect(screen.getByText('Your images appear here')).toBeTruthy();
    expect(screen.getByText(/start a conversation, then refine it/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Single Shot' }));
    expect(screen.getByText(/A follow-up prompt works from the latest image/)).toBeTruthy();
    unmount();
    await renderImageTab('recraft/recraft-v4.1-flash', 'edit');
    expect(screen.getByText(/This model works from text only/)).toBeTruthy();
  });
});
