# AI Social Media — Hackathon Project

**Automated, brand-aware content creation for LinkedIn & Instagram** with agentic self-feedback and human-in-the-loop editing.

## Features (Challenge Alignment)

### A. Brand & design understanding
- **Website URL**: Fetches and extracts text; infers voice and visual identity.
- **Existing posts**: Paste LinkedIn/Instagram copy to match tone, emoji usage, CTA style.
- **Brand guidelines**: Optional text for colors, tone, do's and don'ts.
- Outputs: approximate brand voice (tone, emoji, CTA), visual cues (colors, layout, logo placement), consistent language patterns.

### B. Social media planning input
- **Content plan** with: intent (promote hackathon, announce winners/speakers, partnership, track/demo day, etc.), platform (LinkedIn, Instagram, both), optional date/tone/CTA.
- **RAG / design elements**: speaker names, prize announcements, custom copy to weave in.
- Example: Hack-Nation hackathon + Super Bowl / Olympics references.

### C. Automated post generation
- For each plan item: **multiple variations** (default 3).
- Each variation: **caption**, **hashtags**, **overlay text** (short, readable), **background image** (DALL·E 3).
- Optimized for clarity, mobile readability, and platform norms (LinkedIn vs Instagram).

### D. Agentic self-feedback loop
- **2 internal review rounds** before showing results.
- Criteria: brand consistency, message clarity, CTA effectiveness, text readability on image.
- Model critiques and improves its own outputs (caption, overlay, hashtags).

### E. Human-in-the-loop
- **Select** a preferred variation (thumbs up).
- **Suggest edits**: tone, wording, CTA, layout — system applies iteratively.
- **Regenerate** from a short description (iterative, not from scratch).

## Quick start

```bash
npm install
# Create .env from example (PowerShell: Copy-Item .env.example .env)
copy .env.example .env
# Add your OPENAI_API_KEY to .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

1. **Infer brand**: Enter a website URL and/or paste existing posts (or guidelines), click **Infer brand**.
2. **Content plan**: Add items (e.g. “Promote hackathon”, “Announce winners”). Fill title, description, CTA, and optional RAG (speakers, prizes).
3. **Generate**: Select one plan item, click **Generate variations**. Wait for 3 variations + 2 feedback rounds (+ images if API key set).
4. **Edit**: Select a variation, click **Edit**, then adjust tone/wording/CTA/layout or describe a full change and **Apply edits** or **Regenerate from description**.

## Tech stack

- **Next.js 14** (App Router), TypeScript, Tailwind.
- **OpenAI**: GPT-4o-mini for brand inference, captions, overlay, feedback loop; DALL·E 3 for images.
- **Brand parsing**: `cheerio` + `html-to-text` for website extraction.

## Optional extensions (stretch)

- Video post support (short clips, animated overlays).
- Proactive content suggestions from strategy/cadence.
- Multi-platform adaptation (carousels, stories).

## Why it matters

- Scales content creation while keeping brand consistency.
- Combines generative AI with real marketing workflows.
- Agentic self-review + human oversight for postability.
