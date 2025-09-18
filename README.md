# Dog Breed Viewer

## Features

- **Breed list on load** – pulls all breeds and flattens sub-breeds (e.g., `bulldog:french` → “Bulldog · French”).
- **Search & filter** – fast substring search across names.
- **Spelling helper** – “Did you mean…?” suggestions (typo tolerant, e.g., `huskey` → `Husky`).
- **Images for selection** – fetches **3 random photos** for the chosen breed;
- **Nice UI** – glass panels, styled select
- **Robust networking** – **rate limiter** (burst smoothing), **429/5xx retry** with exponential backoff, and **concurrency cap**
- **Graceful states** – separate loading/error messages for **breeds** vs **images**.

## Getting Started

### Prerequisites

- Node.js **18+** (or 20+ recommended)
- npm (or pnpm / yarn)

### Install & Run

```bash
# clone your repo
git clone https://github.com/Fredz1/ReactJS-Technical-Assessment-Dog-Breed-Viewer.git dog-breed-viewer
cd dog-breed-viewer

# install deps
npm install

# start dev server
npm run dev

# build for production
npm run build

# preview the production build
npm run preview
```

Open the local URL that Vite prints in your terminal.

## Configuration

No API keys needed.

You can tune the rate limiter in `src/lib/rateLimiter.js`:

- `RATE_MAX` – max requests per window (default: **5**)
- `RATE_PER_MS` – window size in ms (default: **1000**)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```
