import OpenAI from "openai";
import type { BrandProfile } from "@/types/brand";
import type { ContentPlanEntry, GeneratedPost, Platform } from "@/types/content";
import { v4 as uuidv4 } from "uuid";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

const CAPTION_SYSTEM = `You are a social media copywriter. Write post captions that match the given brand voice and intent.
- For LinkedIn: professional, clear, 1-3 short paragraphs, optional single emoji. Mobile-readable.
- For Instagram: punchy, visual, hooks first, 1-2 lines then CTA, hashtags at end.
- Keep overlay text under 8 words: bold, scannable, and readable on small screens.
- Ask: would a company post this? Ensure clarity and a clear CTA.`;

function platformGuidance(platform: Platform): string {
  if (platform === "linkedin")
    return "LinkedIn: professional tone, no excessive emojis, clear value proposition.";
  if (platform === "instagram")
    return "Instagram: engaging hook, concise, strong CTA, suggest 5-8 relevant hashtags.";
  return "Write two variants in one response: one LinkedIn-style, one Instagram-style.";
}

export async function generateCaptionAndOverlay(
  brand: BrandProfile,
  entry: ContentPlanEntry,
  variationIndex: number
): Promise<{ caption: string; overlayText: string; hashtags: string[] }> {
  const rag = entry.ragContent
    ? `
RAG / Design elements to include:
- Speakers: ${entry.ragContent.speakerNames?.join(", ") || "—"}
- Prizes/announcements: ${entry.ragContent.prizeAnnouncements?.join("; ") || "—"}
- Custom copy to weave in: ${entry.ragContent.customCopy || "—"}
`
    : "";

  const prompt = `
Brand: ${brand.companyName}
Tone: ${brand.voice.tone}, emoji: ${brand.voice.emojiUsage}, CTA style: ${brand.voice.ctaStyle}
Intent: ${entry.intent}${entry.title ? ` — ${entry.title}` : ""}
${entry.description ? `Description: ${entry.description}` : ""}
${entry.cta ? `CTA: ${entry.cta}` : ""}
${rag}
${platformGuidance(entry.platform)}

Generate variation #${variationIndex + 1}:
1. Caption (full post text).
2. Overlay text (max 8 words, for image) — bold headline only.
3. Hashtags as a JSON array of strings (Instagram-style; for LinkedIn use fewer or omit in caption).

Reply with JSON only:
{ "caption": "...", "overlayText": "...", "hashtags": ["#a","#b"] }
`;

  if (!process.env.OPENAI_API_KEY) {
    return {
      caption: `Join us for ${entry.title || entry.intent}. ${entry.cta || "Learn more."}`,
      overlayText: entry.title || "Save the date",
      hashtags: ["#event", "#innovation"],
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: CAPTION_SYSTEM },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Empty response");
    const parsed = JSON.parse(raw) as {
      caption?: string;
      overlayText?: string;
      hashtags?: string[];
    };
    return {
      caption: parsed.caption || "",
      overlayText: parsed.overlayText || entry.title || "Learn more",
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
    };
  } catch {
    return {
      caption: `Join us for ${entry.title || entry.intent}. ${entry.cta || "Learn more."}`,
      overlayText: entry.title || "Save the date",
      hashtags: ["#event", "#innovation"],
    };
  }
}

export async function generateImagePrompt(
  brand: BrandProfile,
  entry: ContentPlanEntry,
  overlayText: string
): Promise<string> {
  const style = `${brand.visuals.layoutStyle} layout, ${brand.visuals.fontStyle} typography, primary color ${brand.visuals.primaryColor}. Professional social media graphic, high contrast, text area left clear for overlay. No text in image.`;
  const intentDesc =
    entry.intent === "promote_hackathon"
      ? "tech hackathon event, developers, innovation"
      : entry.intent === "announce_winners"
        ? "celebration, winners, achievement"
        : entry.intent === "announce_speakers"
          ? "speakers, stage, conference"
          : "professional announcement, modern";
  return `${intentDesc}, ${style}. Suitable for ${entry.platform}. Clean background for overlay: "${overlayText}".`;
}

export async function generateImageWithDalle(prompt: string): Promise<string | null> {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt.slice(0, 4000),
      n: 1,
      size: "1024x1024",
      response_format: "url",
      quality: "standard",
    });
    const url = response.data?.[0]?.url;
    return url ?? null;
  } catch {
    return null;
  }
}

export async function generateOnePost(
  brand: BrandProfile,
  entry: ContentPlanEntry,
  variationIndex: number,
  generateImage: boolean
): Promise<GeneratedPost> {
  const { caption, overlayText, hashtags } = await generateCaptionAndOverlay(
    brand,
    entry,
    variationIndex
  );
  const imagePrompt = await generateImagePrompt(brand, entry, overlayText);
  let imageUrl: string | undefined;
  if (generateImage) {
    const url = await generateImageWithDalle(imagePrompt);
    imageUrl = url ?? undefined;
  }
  return {
    id: uuidv4(),
    planEntryId: entry.id,
    variationIndex,
    caption,
    hashtags,
    overlayText,
    imagePrompt,
    imageUrl,
    platform: entry.platform,
    revisionNumber: 0,
  };
}

export async function generateVariations(
  brand: BrandProfile,
  entry: ContentPlanEntry,
  count: number,
  generateImage: boolean
): Promise<GeneratedPost[]> {
  const posts: GeneratedPost[] = [];
  for (let i = 0; i < count; i++) {
    const post = await generateOnePost(brand, entry, i, generateImage);
    posts.push(post);
  }
  return posts;
}
