# Copykit

A UX microcopy generator for product designers. Paste a screenshot, describe a UI element, or both — and get 5 polished copy variants in seconds, powered by Gemini 2.5 Flash.

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Gemini API key

Copy the example env file and fill in your key:

```bash
cp .env.local.example .env.local
```

Open `.env.local` and replace `your_key_here` with your actual key:

```
GEMINI_API_KEY=AIza...
```

Get a key at [aistudio.google.com](https://aistudio.google.com/app/apikey).

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google Gemini API key |

The key is only used server-side and never exposed to the browser.

---

## Deploy to Netlify

### Option A — Netlify UI (recommended for first deploy)

1. Push this repo to GitHub (or GitLab / Bitbucket).
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
3. Connect your Git provider and select the repo.
4. Build settings are auto-detected from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
5. Go to **Site configuration → Environment variables** and add:
   - `GEMINI_API_KEY` → your key
6. Click **Deploy site**.

### Option B — Netlify CLI

```bash
# Install CLI globally (once)
npm install -g netlify-cli

# Log in
netlify login

# Link to a new or existing site
netlify init

# Set the env var
netlify env:set GEMINI_API_KEY your_key_here

# Deploy
netlify deploy --build --prod
```

---

## Tech stack

- [Next.js 16](https://nextjs.org) — App Router, server-side API route
- [React 19](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Google Generative AI SDK](https://www.npmjs.com/package/@google/generative-ai) — Gemini 2.5 Flash
- [Lucide React](https://lucide.dev) — icons
- [@netlify/plugin-nextjs](https://www.npmjs.com/package/@netlify/plugin-nextjs) — Netlify adapter
