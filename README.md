# VoiceTask

A React Native app that turns a voice recording into one or more Linear issues. Tap record, speak your tasks, and the app transcribes, splits them, assigns each to the right Linear project, and creates the issues — all in one tap.

## How it works

1. **Record** — `expo-av` captures audio on-device.
2. **Transcribe** — audio is sent to OpenAI Whisper.
3. **Parse** — the transcript is sent to `gpt-5.4-nano` with a strict prompt that extracts tasks, assigns each to a project, and writes descriptions using only what the user actually said.
4. **Preview** — the parsed tasks appear in a Linear-style list. You can edit title/description/project or delete before confirming.
5. **Create** — each task becomes an issue in your Linear workspace via the GraphQL API.
6. **Observe** (optional) — every Whisper and GPT call is traced to [Langfuse](https://langfuse.com) with token counts, cost, and cache hits.

## Prerequisites

- Node.js 20+
- [Expo Go](https://expo.dev/go) on your phone, or an Android emulator
- A [Linear](https://linear.app) workspace with a team
- An [OpenAI](https://platform.openai.com) account with API access
- (Optional) a [Langfuse](https://cloud.langfuse.com) project for observability

## Setup

### 1. Clone and install

```bash
git clone https://github.com/KrishBhimani/speak-to-linear.git
cd speak-to-linear
npm install
```

An `.npmrc` with `legacy-peer-deps=true` is included to work around a minor React peer-dep mismatch. `patch-package` runs automatically via `postinstall` to apply a required fix to `langfuse-core` (dynamic `import()` not supported by Hermes).

### 2. Get your API keys

**Linear**
- Go to Settings → Security & access → Personal API keys → *New API key*. Copy the `lin_api_...` value.
- Get your team ID: visit `https://linear.app/YOUR_WORKSPACE/team/ENG/active` (or similar) and inspect the URL, or run a GraphQL query for `teams { id name }`.

**OpenAI**
- Create a key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Make sure your account has credit / a payment method.

**Langfuse** (optional)
- Create a project at [cloud.langfuse.com](https://cloud.langfuse.com), then Settings → API Keys → *Create new key pair*. Copy both the public (`pk-lf-...`) and secret (`sk-lf-...`) keys.

### 3. Configure environment

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```
EXPO_PUBLIC_LINEAR_API_KEY=lin_api_...
EXPO_PUBLIC_LINEAR_TEAM_ID=<your-team-uuid>
EXPO_PUBLIC_OPENAI_API_KEY=sk-proj-...
EXPO_PUBLIC_LANGFUSE_PUBLIC_KEY=pk-lf-...     # optional
EXPO_PUBLIC_LANGFUSE_SECRET_KEY=sk-lf-...     # optional
EXPO_PUBLIC_LANGFUSE_HOST=https://cloud.langfuse.com  # optional
```

If you omit the Langfuse keys, observability is disabled automatically and the app works as normal.

### 4. Run in development

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `a` for an Android emulator.

## Build a production APK

Install EAS and log in (free Expo account):

```bash
npm install -g eas-cli
eas login
eas init
```

Register your env vars as EAS secrets so the cloud builder can inject them:

```bash
eas secret:create --scope project --name EXPO_PUBLIC_LINEAR_API_KEY --value "..."
eas secret:create --scope project --name EXPO_PUBLIC_LINEAR_TEAM_ID --value "..."
eas secret:create --scope project --name EXPO_PUBLIC_OPENAI_API_KEY --value "..."
# and any optional Langfuse keys
```

Build:

```bash
eas build -p android --profile preview
```

EAS runs the build in the cloud (~10–15 min on the free tier) and returns a download URL. Install the APK on your phone. For Play Store publishing, use `--profile production` to produce an AAB.

> Note: `EXPO_PUBLIC_*` variables are inlined into the JS bundle at build time and are extractable from the APK. This is fine for a personal build, but don't distribute the APK publicly with your own keys — add a small backend proxy if you need to share the app.

## Project structure

```
app/                  # expo-router screens (index, preview, done)
components/           # RecordButton, TaskCard, ProjectPicker
services/
  audio.ts            # recording lifecycle
  openai.ts           # Whisper + GPT + Langfuse tracing
  linear.ts           # GraphQL client (fetch projects, create issues)
  localStoragePolyfill.ts  # shim for Langfuse in RN
store/useAppStore.ts  # Zustand store (projects, tasks, issues)
constants/
  config.ts           # env var bindings
  theme.ts            # colors, typography, spacing
patches/              # patch-package patches (langfuse-core)
```

## Customizing the prompt

The GPT system prompt lives in [`services/openai.ts`](services/openai.ts). It enforces a strict no-hallucination rule — descriptions may only contain what the user actually said. Tweak that prompt to change how tasks are split, titled, or described.

## Running tests

```bash
npm test
```

Jest runs two projects: a Node env for services and `jest-expo` for components.

## Tech stack

- Expo SDK 54 / React Native 0.81
- expo-router (file-based routing)
- expo-av (audio recording)
- OpenAI SDK v6 (Whisper + gpt-5.4-nano, with `prompt_cache_retention: "24h"` for cost savings)
- Linear GraphQL API
- Langfuse v3 (optional tracing)
- Zustand (state)
- TypeScript

## License

MIT
