# ThinkHere

**Privacy-first AI chat that runs entirely in your browser.** [thinkhere.ai](https://thinkhere.ai)

Your device processes your prompts and images locally. Try SmolLM2 on the public site or sign in at [app.thinkhere.ai](https://app.thinkhere.ai/) for all ten chat models.

## How it works

ThinkHere downloads and runs open-source language models directly in your browser using WebGPU for GPU-accelerated inference. Your browser can reuse downloaded files on later visits.

The next ThinkHere release uses three chat runtimes.

- **WebLLM + MLC** runs SmolLM2 and Llama.
- **Inkling 2 Mini** uses a [dedicated WebGPU engine](https://huggingface.co/spaces/scasella91/Inkling-2-Mini-WebGPU-Studio/tree/5bed7b80adf67ec585dbbcc87a86419ec7df4056) and verified, versioned downloads in the origin private file system.
- **Transformers.js 4.3.2 + ONNX Runtime Web** loads the text and vision graphs, then generates answers on WebGPU.

The public demo and the signed-in app serve model files from `cdn.thinkhere.ai` on Cloudflare R2.
Hugging Face links below open the public model cards.

### Models in the next release

Inkling 2 Mini replaces Mistral 7B in the next signed-in app update. The [current comparison](https://thinkhere.ai/data/benchmarks/2026-12/ThinkHere-model-comparison.pdf) still includes Mistral.

[Compare all ten models](https://thinkhere.ai/benchmarks.html) by download size, time to first text and task performance. The comparison runs without WebGPU and makes no model requests. The [scoring guide](https://thinkhere.ai/data/benchmarks/2026-12-inkling/protocol.txt) describes the browser tests, including the separate search and speech results.

| Model | Size | Runtime | Description |
|-------|------|---------|-------------|
| [ThinkHere Mini](https://huggingface.co/ipattis/ThinkHere-Mini-Qwen3.5-0.8B-Qwen4-Distill-ONNX-v1) | 813 MB | Transformers.js | Qwen3.5 0.8B for short questions and single images |
| [ThinkHere Compact](https://huggingface.co/ipattis/ThinkHere-Compact-Qwen3.5-2B-Qwen4-Distill-ONNX-v1) | 2.08 GB | Transformers.js | Qwen3.5 2B for fuller explanations and single images |
| Gemma 4 E2B | ~3.4 GB | Transformers.js | Text and images with optional thinking mode |
| Gemma 4 E4B | ~5.2 GB | Transformers.js | Text and images with optional thinking mode |
| Qwen3.5 0.8B | ~873 MB | Transformers.js | Text and images in under 1 GB |
| Qwen3.5 2B | ~2.22 GB | Transformers.js | Text, images and table reading |
| Qwen3.5 4B | ~3.8 GB | Transformers.js | Text, images and structured output |
| SmolLM2 1.7B | ~965 MB | WebLLM | Text chat in the public demo |
| [Inkling 2 Mini](https://huggingface.co/scasella91/Inkling-2-Mini-GT-VQ4D-WebGPU/tree/454defa9ed7a7dfa0eaedd1d47427e53f106805c) | 7.23 GB | WebGPU | Text only, 4,096 tokens, desktop Full GPU |
| Llama 3.2 1B | ~704 MB | WebLLM | Meta's compact text model |

### Inkling 2 Mini

The next release uses the GT-VQ4D High-IQ v2 text export by scasella91 with Full GPU residency and 4-bit GT-KV. The 4,096-token window includes input and output. The browser allocated about 6.8 GiB of GPU buffers on our test Mac, excluding other memory. [See the comparison](https://thinkhere.ai/benchmarks.html#inkling-2-mini) and [Apache 2.0 licence](https://www.apache.org/licenses/LICENSE-2.0). After the switch, users can remove an old Mistral 7B download through Manage cached data without clearing chats.

### How Mini and Compact were distilled

A local Qwen4 35B teacher answered synthetic prompts. Each Qwen3.5 student trained on 2,308 examples, including 281 with images. Another 159 were held out for validation. We combined the teacher’s final answers with probabilities for up to 16 aligned alternative tokens when available. No user chats were used.

The original vision encoder stayed fixed. The ONNX export includes calibrated 4-bit text weights, the FP16 vision encoder and low-rank decoder updates. The [guide](https://thinkhere.ai/guide.html#thinkhere-models) covers test results, limitations and device requirements.

## Features

### Multimodal input
Gemma 4, Qwen3.5, Mini and Compact accept text and images in the app. Attach an image using the image button, paste it from the clipboard or drag it onto the chat. Mini and Compact accept one image per message. Pro voice input uses Whisper to transcribe microphone recordings into editable text on the device.

### Knowledge base (RAG)
Upload documents (.txt, .md, .json, .csv, and more) to build a local knowledge base. Documents are chunked, embedded using a dedicated embedding model ([Qwen3-Embedding-0.6B](https://huggingface.co/onnx-community/Qwen3-Embedding-0.6B-ONNX)), and stored in IndexedDB — everything stays in your browser. When RAG is enabled, each query triggers a hybrid search (70% semantic similarity + 30% keyword overlap) and the most relevant chunks are injected into the prompt. Toggle RAG on/off from the Knowledge Base section in settings. Documents persist across page reloads; the embedding model is cached after the first download. Chunks are cached in memory after the first retrieval for fast subsequent queries.

### System prompts
Choose from built-in presets (Coding Assistant, Writing Editor, Translator, Concise Mode) or write a custom system prompt. Collapsed by default in the settings panel above the chat. Typing a custom prompt switches the dropdown to "Custom" automatically. Mini and Compact both support system instructions.

### Generation controls
Pro users can adjust generation settings where supported. Inkling 2 Mini always uses greedy decoding and supports Max Tokens.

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
Interrupt a response mid-stream with the stop button. Works across all three runtimes.

## Browser requirements

Use a current desktop browser with hardware acceleration enabled. Check the model picker for the features your browser exposes.

The chat models listed here require WebGPU with `shader-f16`. Mini and Compact use an 8,192-token context and non-thinking chat. We tested desktop Chrome on Apple silicon. Minimum memory, mobile performance and other GPUs remain unverified.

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
├── index.html      # Public demo and sign-in
├── benchmarks.html # Static comparison with local filters
├── data/benchmarks # Dated results, scoring guide and preview chart
├── css/            # Site and report styles
├── js/             # Demo and comparison scripts
├── favicon.svg     # Browser tab icon
├── 404.html        # Custom 404 page for GitHub Pages
├── .nojekyll       # Bypasses Jekyll on GitHub Pages
├── .gitignore
├── LICENSE          # MIT
└── README.md
```

## License

[MIT](LICENSE)
