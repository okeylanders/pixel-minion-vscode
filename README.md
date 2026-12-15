<p align="center">
  <img src="assets/pixel-minion-icon.png" alt="Pixel Minion" width="128"/>
</p>

<h1 align="center">Pixel Minion</h1>
<p align="center">
  <strong>AI-powered image and SVG generation inside VS Code</strong>
</p>

<p align="center">
  Generate images and svgs ( vector graphics ) directly in your editor using cutting-edge AI models like Flux, Nano Banana, Chat GPT, and more via OpenRouter.
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=OkeyLanders.pixel-minion">
    <img src="https://img.shields.io/visual-studio-marketplace/v/OkeyLanders.pixel-minion?style=flat-square&label=VS%20Marketplace&logo=visual-studio-code" alt="VS Marketplace Version"/>
  </a>
  <a href="https://marketplace.visualstudio.com/items?itemName=OkeyLanders.pixel-minion">
    <img src="https://img.shields.io/visual-studio-marketplace/i/OkeyLanders.pixel-minion?style=flat-square&label=Installs&logo=visual-studio-code" alt="VS Marketplace Installs"/>
  </a>
  <a href="https://github.com/okeylanders/pixel-minion-vscode/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/license-AGPL--3.0-blue?style=flat-square" alt="License"/>
  </a>
  <a href="https://buymeacoffee.com/okeylanders">
    <img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-orange?style=flat-square&logo=buy-me-a-coffee" alt="Buy Me a Coffee"/>
  </a>
</p>

---
<p align="center">
  <img src="screenshots/hero-1-image-conversation.png" alt="Image Generation" width="600"/>
</p>

<p align="center">
  <img src="screenshots/hero-2-svg-conversation.png" alt="Image Generation" width="600"/>
</p>

---

## 🎉 What's New in v1.6.0

> **Nano Banana 3** — Google's newest image model, in Conversation and Single Shot.
>
> **More Single Shot models** — FLUX 3.1 Image (up to 4K), MAI-Image 2.7, Recraft V4.1 Flash V2, Meta Muse Image, and MiniMax H3 Image with up to 16 reference images. Many existing models gain aspect ratios and reference slots.
>
> **SVG** — Gemini 4 Carbon, ranked first for SVG on Design Arena, joins the recommended code models.
>
> **Retired models** — Models OpenRouter no longer serves (GPT Image 1 / 1 Mini, GPT-5 Image Mini, MAI-Image 2.5 / 2.5 Pro) and GPT-5 Image, which retires on December 11, are removed, and a saved selection moves to its successor.
>
> **📋 Full Changelog** - See [CHANGELOG.md](CHANGELOG.md) for complete release notes.

---
<p align="center">
<details>
<summary><strong>📸 Screenshot Gallery</strong> (click to expand)</summary>

<p align="center">
  <img src="screenshots/image-generation-multiturn.png" alt="Image Generation" width="600"/>
</p>

<p align="center">
  <img src="screenshots/svg-book-colorize-with-code.png" alt="SVG Colorize" width="600"/>
</p>

</details>
</p>

---

## ✨ Features at a Glance

Pixel Minion provides two powerful generation tabs in a dedicated sidebar panel:

- 🖼️ [**Image Generation**](#image-generation) - Text-to-image and image-to-image generation with [seed control](#image-seeds) and prompt enhance.
- ✏️ [**SVG Generation**](#svg-generation) - Create vector graphics with [multi-size preview](#svg-preview-sizes) and [code extraction](#svg-easy-code-extract)
- 🎨 [**AI SVG Edits**](#svg-colorize) - [Colorize](#svg-colorize), simplify, [animate](#svg-animate), or remove elements from existing SVGs
- 💬 [**Multi-Turn Conversations**](#image-multiturn) - Refine your images and SVGs through iterative prompts
- 📊 [**Token Usage Tracking**](#settings-token-usage) - Real-time token and cost display per turn
- 🔗 [**Reference Image Support**](#image-generation) - Use existing images and SVGs as context for generation
- ⚙️ [**Settings**](#settings) - [Model selection](#settings-model-override), API key management, and [debugging](#settings-debugging)

> **Tip:** For best experience, **widen your sidebar** to give Pixel Minion room to display all its features comfortably.

---

## 🚀 Getting Started

### Installation

1. Install from the [VS Code Marketplace](https://marketplace.visualstudio.com/)
2. Open the Pixel Minion panel from the activity bar (icon in sidebar)
3. Configure your OpenRouter API key in Settings (gear icon)
4. Start generating!

### Quick Start

1. **Choose a tab** - Image or SVG generation
2. **Enter a prompt** - Describe what you want to create
3. **Select options** - For images, choose Conversation or Single Shot, then a model and its supported aspect ratio, resolution and seed options
4. **Generate** - Click the Generate button
5. **Refine** - Use the follow-up input where the model supports it; use the results-pane arrows to browse earlier image threads

**Accessing Settings:**

Click the **gear icon** in the Pixel Minion panel header to open settings.

---

## 🔑 OpenRouter API Key

**Required:** All features require an OpenRouter API key.

### Setting Up OpenRouter

1. **Get an API Key**:
   - Visit [openrouter.ai](https://openrouter.ai/)
   - Create a pay-as-you-go account
   - Generate an API key

2. **Add Your Key**:
   - Click the **gear icon** in Pixel Minion's panel header
   - Paste your key in the "OpenRouter API Key" field
   - Your key is securely stored in your OS keychain
   - Click Save to apply the key

<p align="center">
  <img src="screenshots/settings-apikey.png" alt="Image Generation Controls" width="500"/>
</p>

---

## 🛠️ Tools Overview

<a id="image-generation"></a>

### 🖼️ Image Generation

Generate images from text prompts or refine existing images with AI.

<p align="center">
  <img src="screenshots/image-generation-header.png" alt="Image Generation Controls" width="500"/>
</p>

**Key Features:**

- **Text-to-Image** - Describe what you want, get an image
- **Image-to-Image** - Upload reference images for context
- **SVG Context** - Attach SVG files in Image-to-Image
- **Conversation or Single Shot** - Keep the full conversation with compatible models, or send a prompt and references for each generation
- **Thread Navigation** - Browse previous threads with the arrows in the results pane; save images or start a new thread from one
- **Aspect Ratio and Resolution** - Choose from the selected model's supported sizes, including Auto where available
- **Seed Control** - Set a seed when the model supports one
- **Enhance Prompt** - AI-powered prompt enhancement button
- **Token Usage** - See tokens and cost per generation

**Available Models:**

| Model | Description |
|-------|-------------|
| **Nano Banana 3 / 2 / 2.1 / Pro** | Google's image models, with Conversation support; Nano Banana 2 is the default and Nano Banana 3 is recommended |
| **GPT Image 2 / 2.5 / 2.6** | OpenAI image generation through Single Shot |
| **GPT-5.4 Image 2** | Conversation support (the only GPT model with it) |
| **FLUX 3.1 / FLUX.3 / FLUX.3 Klein** | Black Forest Labs image models |
| **Qwen Image 3 / 3 Pro / 2.1 Turbo** | Qwen image generation |
| **Krea K3 Edit / Recraft Styles** | Models that require reference images |
| **Seedream 5.5 / MAI-Image 2.7 / 2.7 Flash** | Single Shot generation and reference-guided edits |
| **Meta Muse Image / MiniMax H3 Image** | Single Shot generation with up to 10 / 16 reference images |
| **Riverflow / Grok Imagine** | Additional image families in the model browser |

Search the model browser or group it by provider, family or release date. Each card shows the model's supported options and pricing basis. The list is filtered by the selected mode.

The newest five earlier threads are retained across reloads, subject to the saved-history size limit. Save images you want to keep; a note explains when previews or older threads will be omitted. Threads created before v1.4.0 open as Single Shot because they have no stored conversation transcript.

**Best Practices:**

- Start with a clear, descriptive prompt
- Use reference images for style guidance
- Iterate with the chat input for refinements
- Try different seeds for variety

<a id="image-multiturn"></a>
<p align="center">
  <img src="screenshots/image-multiturn-refinement.png" alt="Multi-turn Refinement" width="500"/>
</p>
<p align="center"><em>Refine your images through multi-turn conversations</em></p>

<a id="image-seeds"></a>
<p align="center">
  <img src="screenshots/image-result-card.png" alt="Multi-turn Refinement" width="500"/>
</p>
<p align="center"><em>Copy Randomly Generated Seed to Clipboard | Click To Save Image To Open Project</em></p>

---

<a id="svg-generation"></a>

### ✏️ SVG Generation

Generate native vector graphics with Recraft or SVG markup with text models.

<p align="center">
  <img src="screenshots/svg-generation-result.png" alt="SVG Generation" width="500"/>
</p>

**Key Features:**

- **Text-to-SVG** - Describe the vector graphic you want
- **SVG-to-SVG** - Make AI Edits to Existing SVGs: Colorize, Simplify, Animate, Remove Elements, etc.
- **Reference Image** - Upload an image for the AI to vectorize or reference. ( this is not perfect - ha )
- **Multi-Size Preview** - See your SVG at 32px, 64px, and 128px
- **Code View** - View and copy the raw SVG code
- **Multi-Turn Conversations** - Refine code-model SVGs through iteration; native Recraft SVGs use a new generation for each change
- **Isolated Previews** - Generated SVG cannot restyle the panel; documents that contain unsafe content cannot be previewed or saved
- **Token Usage** - See tokens and cost per generation
- **Easy Debug View** - Click "Bug" in top right corner to launch output and view errors or console messages.

**Available Models:**

| Model | Description |
|-------|-------------|
| **Recraft V4.1 Pro Vector** | Default — native SVG, 1:1 output |
| **Recraft V4.1 Vector** | Lower-cost native SVG, 1:1 output |
| **Claude Opus 5.5 / Fable 5.2** | Recommended for SVG code generation |
| **Gemini 4 Carbon / GPT-6.3 Astra / GPT-6.2 Sol** | Recommended for SVG code generation |
| **Gemini 4 Neon / Gemini 4 Argon / Gemini 4 Hydrogen / Gemini 3.8 Flash** | Additional SVG code models |
| **DeepSeek V4.1 Flash 1214 / Muse Spark 1.3** | Lower-cost SVG code models with image input |

The model browser separates Native SVG from SVG code models and includes additional Anthropic, OpenAI and xAI options.

**Best Practices:**

- Be specific about colors, shapes, and style
- Do not attach large SVGs; SVGs with embedded images don't work.
- Reference standard SVG elements if you know them
- Use the preview sizes to check scalability
- Copy the code for use in your projects

<a id="svg-warning"></a>

> [!WARNING]
> ⚠️ **Not all SVGs are created equal!**
>
> Some SVGs are "fake" — they wrap bitmaps or embedded images that text models will attempt to extract and interpret. Results vary on these. Multi-turn conversations help refine the output.
>
> *Fun fact: I created, animated, and colored the Pixel Minion icon entirely in this tool!* ✨

<a id="svg-preview-sizes"></a>
<p align="center">
  <img src="screenshots/svg-multisize-thumbnails.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Preview your SVG at 32px, 64px, and 128px to verify scalability</em></p>

<a id="svg-easy-code-extract"></a>
<p align="center">
  <img src="screenshots/svg-code-view.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Easily Review/Copy Code From Generated SVG </em></p>

<a id="svg-animate"></a>
<p align="center">
  <img src="screenshots/animate-svgs.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Animate SVGs</em></p>

<a id="svg-colorize"></a>
<p align="center">
  <img src="screenshots/svg-colorize-1-of-2.png" alt="SVG Colorize Before" width="250" style="vertical-align: top"/>
  <img src="screenshots/svg-colorize-2-of-2.png" alt="SVG Colorize After" width="250" style="vertical-align: top"/>
</p>
<p align="center"><em>Edit / Colorize SVGs</em></p>


---

<a id="settings"></a>

## ⚙️ Settings

Click the **gear icon** in the Pixel Minion header for settings:

<p align="center">
  <img src="screenshots/settings-panel.png" alt="Settings Panel" width="500"/>
</p>

### General Settings

- **OpenRouter API Key** - Securely stored in OS keychain

### Model Selection

- **Image Model** - Model for image generation (default: Nano Banana 2; Nano Banana 3 is recommended)
- **SVG Model** - Model for SVG generation. Recraft V4.1 Pro Vector is the default. Code recommendations include Gemini 4 Carbon, Claude Opus 5.5, Claude Fable 5.2, GPT-6.3 Astra and GPT-6.2 Sol.

Picker selections save automatically and sync with your VS Code preferences. To enter a custom model ID, use the field beneath the picker and press Use or Enter. API keys have explicit Save and Clear controls.

<a id="settings-model-override"></a>
<p align="center">
  <img src="screenshots/settings-models.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Manually Override Model IDs from Dropdowns</em></p>

<a id="settings-debugging"></a>
<p align="center">
  <img src="screenshots/header-icons.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>View Debug Window by Clicking the Bug</em></p>

<p align="center">
  <img src="screenshots/output-logs.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Clear Output Logging</em></p>

<a id="settings-token-usage"></a>
<p align="center">
  <img src="screenshots/header-token-counter.png" alt="SVG Multi-Size Preview" width="500"/>
</p>
<p align="center"><em>Keep Track of Tokens & Cost</em></p>

The header shows your OpenRouter balance. Expand it for account and key-limit details, the latest request's usage, and a refresh control. A failed refresh keeps the last known figures marked as stale; changing API keys clears the previous account's figures immediately.

---

## 🎯 Use Cases

### For Game Developers

- Generate sprites
- Create icons at multiple sizes
- Prototype visual concepts quickly

### For Web Developers

- Generate SVG icons and illustrations
- Create placeholder images
- Prototype UI graphics

### For Designers

- Quickly iterate on visual concepts
- Generate reference images
- Create scalable vector graphics

### For Content Creators

- Generate images for articles and posts
- Create custom illustrations
- Prototype visual ideas

---

## 📖 Technical Details

### Architecture

Built with **Clean Architecture** principles:

- Separation of concerns across layers
- Message-based communication
- Extensible provider system

### Privacy & Security

- **Secure API Key Storage** - Keys stored in OS keychain (Keychain Access, Credential Manager, libsecret) via VS Code SecretStorage
- **No Logging** - Extension communicates directly with OpenRouter and does not log to any other parties.
- **No Training** - Configure OpenRouter models to opt-out of training data

### Requirements

- VS Code 1.93.0 or higher
- OpenRouter API account

---

## 💡 Tips & Best Practices

### Sidebar Width

- **Widen your sidebar** - Pixel Minion has rich UI elements; give it room to breathe
- Drag the sidebar edge to ~400-600px for optimal layout

### Prompting Tips

- Be descriptive and specific
- Mention style, colors, composition
- Use reference images for better results
- Iterate with refinement prompts

### Cost Management

- Use the token display to track costs
- Choose efficient models for prototyping
- Use premium models for final outputs

---

## 🤝 Contributing

We welcome contributions! See the codebase for:

- Clean Architecture with TypeScript
- React-based webview UI
- Jest testing framework
- ESLint for code quality

---

## 📄 License

**AGPL-3.0 with Commons Clause** - Source-available, no resale, no closed-source derivatives.

This means:
- Free to use for personal and open-source projects
- Full source code available
- Modify and share under the same terms
- Cannot resell or create proprietary derivatives

See [LICENSE](LICENSE) for complete terms.

---

## ☕ Support Development

If Pixel Minion helps your workflow, consider [buying me a coffee](https://buymeacoffee.com/okeylanders)!

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support%20development-orange?style=for-the-badge&logo=buy-me-a-coffee)](https://buymeacoffee.com/okeylanders)

---

## 🙏 Acknowledgments

Built with:
- [OpenRouter](https://openrouter.ai/) - AI model routing
- [VS Code Extension API](https://code.visualstudio.com/api) - Platform
- [React](https://react.dev/) - UI framework

Development assisted by:
- [Claude Code](https://www.anthropic.com/claude) - AI pair programming
- [Cline](https://github.com/cline/cline) - AI coding assistant for VS Code

---

## 🎨 Part of the Minion Suite

**Pixel Minion** is part of the **Minion Suite** of VS Code extensions:

| Extension | Description |
|-----------|-------------|
| **[Prose Minion](https://marketplace.visualstudio.com/items?itemName=OkeyLanders.prose-minion)** | AI-powered writing assistant for VS Code - grammar, style, and prose enhancement |
| **Pixel Minion** | AI-powered image and SVG generation (you are here!) |

More minions coming soon...

---

<p align="center">
  <strong>Happy Creating!</strong>
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=OkeyLanders.pixel-minion">Install from Marketplace</a> •
  <a href="https://github.com/okeylanders/pixel-minion-vscode/issues">Report Issue</a> •
  <a href="https://buymeacoffee.com/okeylanders">Support Development</a>
</p>
