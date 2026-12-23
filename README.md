# ThinkHere

**Privacy-first AI chat that runs entirely in your browser.** [thinkhere.ai](https://thinkhere.ai)

Your device processes your prompts and images locally. Try SmolLM2 on the public site or sign in at [app.thinkhere.ai](https://app.thinkhere.ai/) for the full chat model library.

## How it works

ThinkHere downloads and runs open-source language models directly in your browser using WebGPU for GPU-accelerated inference. Your browser can reuse downloaded files on later visits.

The upcoming app update uses two chat runtimes.

- **WebLLM + MLC** runs precompiled models on WebGPU.
- **Transformers.js 4.3.2 + ONNX Runtime Web** loads the text and vision graphs, then generates answers on WebGPU.

The public demo and the signed-in app serve model files from `cdn.thinkhere.ai` on Cloudflare R2.
Hugging Face links below open the public model cards.

### Models in the next app release

Mini and Compact are public on Hugging Face. The app update replacing the full Qwen4 download is pending.

| Model | Size | Runtime | Description |
|-------|------|---------|-------------|
| [ThinkHere Mini](https://huggingface.co/ipattis/ThinkHere-Mini-Qwen3.5-0.8B-Qwen4-Distill-ONNX-v1) | 813 MB | Transformers.js | Qwen3.5 0.8B for short questions and single images |
| [ThinkHere Compact](https://huggingface.co/ipattis/ThinkHere-Compact-Qwen3.5-2B-Qwen4-Distill-ONNX-v1) | 2.08 GB | Transformers.js | Qwen3.5 2B for fuller explanations and single images |
| Gemma 4 E2B | ~3.4 GB | Transformers.js | Google's next-gen multimodal model — text, image & audio, built-in thinking mode |
| Gemma 4 E4B | ~5.2 GB | Transformers.js | Google's larger multimodal model — enhanced reasoning with thinking mode |
| Qwen3.5 0.8B | ~873 MB | Transformers.js | Alibaba's tiny multimodal model — text + vision |
| Qwen3.5 2B | ~2.22 GB | Transformers.js | Alibaba's small multimodal model — great balance of size and quality |
| Qwen3.5 4B | ~3.8 GB | Transformers.js | Alibaba's mid-range multimodal model — strong multilingual & vision |
| SmolLM2 1.7B | ~1 GB | WebLLM | Great balance of size and capability |
| Mistral 7B | ~4.08 GB | WebLLM | Mistral AI's flagship small model — strong reasoning & coding |
| Llama 3.2 1B | ~700 MB | WebLLM | Meta's compact model |

### How Mini and Compact were distilled

A local Qwen4 35B teacher answered synthetic prompts. Each Qwen3.5 student trained on 2,308 examples, including 281 with images. Another 159 were held out for validation. We combined the teacher’s final answers with probabilities for up to 16 aligned alternative tokens when available. No user chats were used.

The original vision encoder stayed fixed. The ONNX export includes calibrated 4-bit text weights, the FP16 vision encoder and low-rank decoder updates. The [guide](https://thinkhere.ai/guide.html#thinkhere-models) covers evaluation, limitations and how to remove files left by the full-size model.

## Features

### Multimodal input
Gemma 4 models support image and audio input alongside text. Attach images via the image button, paste from clipboard, or drag and drop onto the chat. Attached images are displayed in the chat and sent directly to the model for on-device processing. Qwen3.5, Mini and Compact also support image input. Mini and Compact accept one image per message.

### Knowledge base (RAG)
Upload documents (.txt, .md, .json, .csv, and more) to build a local knowledge base. Documents are chunked, embedded using a dedicated embedding model ([Qwen3-Embedding-0.6B](https://huggingface.co/onnx-community/Qwen3-Embedding-0.6B-ONNX)), and stored in IndexedDB — everything stays in your browser. When RAG is enabled, each query triggers a hybrid search (70% semantic similarity + 30% keyword overlap) and the most relevant chunks are injected into the prompt. Toggle RAG on/off from the Knowledge Base section in settings. Documents persist across page reloads; the embedding model is cached after the first download. Chunks are cached in memory after the first retrieval for fast subsequent queries.

### System prompts
Choose from built-in presets (Coding Assistant, Writing Editor, Translator, Concise Mode) or write a custom system prompt. Collapsed by default in the settings panel above the chat. Typing a custom prompt switches the dropdown to "Custom" automatically. Mini and Compact both support system instructions.

### Generation controls
Adjust temperature, top-p, and max tokens via sliders in the settings panel.

### Markdown rendering
Assistant responses are rendered as formatted markdown — headings, lists, code blocks with syntax highlighting, tables, and inline formatting all display properly.

### Conversation export
Export the current conversation as a `.md` file with a single click. Messages are formatted with role headers and timestamps.

### Conversation persistence
Conversations are automatically saved to IndexedDB. Reopen the browser and pick up where you left off. Manage saved conversations from the history panel.

### Document context
Drag and drop a file onto the chat (or use the attach button) to inject its contents as context. Supports text, markdown, code, CSV, and JSON files (up to 50 KB). When a multimodal model is active, dropped images are routed to the image attachment system instead.

### Token count
A live estimate of the current context window usage is displayed below the chat input, with a visual progress bar and warning thresholds.

### Stop generation
Interrupt a response mid-stream with the stop button. Works with both backends (WebLLM and Transformers.js).

## Browser requirements

WebGPU is required for GPU-accelerated inference. Supported browsers:

- **Chrome** 113+
- **Edge** 113+

Other Chromium-based browsers with WebGPU support may also work. Safari and Firefox do not yet fully support WebGPU.

Chat requires WebGPU. Mini and Compact also require `shader-f16`. Both use an 8,192-token context and non-thinking chat. We tested desktop Chrome on Apple silicon. Minimum memory, mobile performance and other GPUs remain unverified.

## Running locally

No build step is needed. Open `index.html` directly, or serve it with any static file server:

```bash
# Python
python3 -m http.server 8000

# Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in a WebGPU-capable browser.

## Deployment

This site is designed for static hosting. To deploy on GitHub Pages:

1. Push the repo to GitHub
2. Go to **Settings > Pages**
3. Set the source to the branch you want to deploy (e.g. `main`)
4. The site will be live at `https://thinkhere.ai`

The `.nojekyll` file is included to ensure GitHub Pages serves files as-is without Jekyll processing.

## Project structure

```
thinkhere/
├── index.html      # The entire application (HTML + CSS + JS)
├── favicon.svg     # Browser tab icon
├── 404.html        # Custom 404 page for GitHub Pages
├── .nojekyll       # Bypasses Jekyll on GitHub Pages
├── .gitignore
├── LICENSE          # MIT
└── README.md
```

## License

[MIT](LICENSE)
