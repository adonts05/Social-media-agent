import OpenAI from "openai";
import type { BrandProfile } from "@/types/brand";
import type { GeneratedPost, FeedbackScores } from "@/types/content";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

const CRITERIA = [
  "brandConsistency: 1-10, does caption and overlay match brand voice and visuals?",
  "messageClarity: 1-10, is the message clear and compelling?",
  "ctaEffectiveness: 1-10, is the call-to-action clear and motivating?",
  "textReadability: 1-10, would overlay text be readable on mobile?",
];

const REVIEW_SYSTEM = `You are a quality reviewer for social media posts. Score each criterion 1-10 and give one short critique.
Output ONLY valid JSON:
{
  "brandConsistency": number,
  "messageClarity": number,
  "ctaEffectiveness": number,
  "textReadability": number,
  "critique": "2-3 sentences with concrete improvement suggestions"
}`;

export async function reviewPost(
  brand: BrandProfile,
  post: GeneratedPost
): Promise<FeedbackScores> {
  if (!process.env.OPENAI_API_KEY) {
    return {
      brandConsistency: 7,
      messageClarity: 7,
      ctaEffectiveness: 7,
      textReadability: 7,
      overall: 7,
      critique: "API not configured; using default scores.",
    };
  }
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: REVIEW_SYSTEM },
        {
          role: "user",
          content: `
Brand: ${brand.companyName}, tone: ${brand.voice.tone}, CTA: ${brand.voice.ctaStyle}
Caption: ${post.caption}
Overlay text: ${post.overlayText}
Criteria: ${CRITERIA.join("\n")}
Respond with JSON only.`,
        },
      ],
      response_format: { type: "json_object" },
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw) return defaultScores();
    const parsed = JSON.parse(raw) as {
      brandConsistency?: number;
      messageClarity?: number;
      ctaEffectiveness?: number;
      textReadability?: number;
      critique?: string;
    };
    const brandConsistency = clamp(parsed.brandConsistency ?? 5);
    const messageClarity = clamp(parsed.messageClarity ?? 5);
    const ctaEffectiveness = clamp(parsed.ctaEffectiveness ?? 5);
    const textReadability = clamp(parsed.textReadability ?? 5);
    const overall = (brandConsistency + messageClarity + ctaEffectiveness + textReadability) / 4;
    return {
      brandConsistency,
      messageClarity,
      ctaEffectiveness,
      textReadability,
      overall: Math.round(overall * 10) / 10,
      critique: parsed.critique,
    };
  } catch {
    return defaultScores();
  }
}

function clamp(n: number): number {
  return Math.min(10, Math.max(1, Math.round(n)));
}

function defaultScores(): FeedbackScores {
  return {
    brandConsistency: 7,
    messageClarity: 7,
    ctaEffectiveness: 7,
    textReadability: 7,
    overall: 7,
    critique: "Review skipped.",
  };
}

const IMPROVE_SYSTEM = `You are a social media editor. Given a post and critique, output an improved version.
Keep the same intent and platform. Only change what the critique asks for.
Output JSON only: { "caption": "...", "overlayText": "...", "hashtags": ["..."] }`;

export async function improvePostFromFeedback(
  brand: BrandProfile,
  post: GeneratedPost,
  feedback: FeedbackScores
): Promise<{ caption: string; overlayText: string; hashtags: string[] }> {
  if (!process.env.OPENAI_API_KEY || !feedback.critique) {
    return {
      caption: post.caption,
      overlayText: post.overlayText,
      hashtags: post.hashtags,
    };
  }
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: IMPROVE_SYSTEM },
        {
          role: "user",
          content: `
Brand: ${brand.companyName}
Current caption: ${post.caption}
Current overlay: ${post.overlayText}
Current hashtags: ${JSON.stringify(post.hashtags)}
Critique to address: ${feedback.critique}
Respond with JSON only.`,
        },
      ],
      response_format: { type: "json_object" },
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw) return { caption: post.caption, overlayText: post.overlayText, hashtags: post.hashtags };
    const parsed = JSON.parse(raw) as {
      caption?: string;
      overlayText?: string;
      hashtags?: string[];
    };
    return {
      caption: parsed.caption ?? post.caption,
      overlayText: parsed.overlayText ?? post.overlayText,
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : post.hashtags,
    };
  } catch {
    return { caption: post.caption, overlayText: post.overlayText, hashtags: post.hashtags };
  }
}

export async function runFeedbackRounds(
  brand: BrandProfile,
  posts: GeneratedPost[],
  rounds: number = 2
): Promise<GeneratedPost[]> {
  let current = posts.map((p) => ({ ...p }));
  for (let r = 0; r < rounds; r++) {
    const updated: GeneratedPost[] = [];
    for (const post of current) {
      const scores = await reviewPost(brand, post);
      const improved = await improvePostFromFeedback(brand, post, scores);
      updated.push({
        ...post,
        caption: improved.caption,
        overlayText: improved.overlayText,
        hashtags: improved.hashtags,
        feedbackScores: scores,
        revisionNumber: post.revisionNumber + 1,
      });
    }
    current = updated;
  }
  return current;
}
