import OpenAI from "openai";
import * as cheerio from "cheerio";
import { convert } from "html-to-text";
import type { BrandProfile, BrandVoice, BrandVisuals } from "@/types/brand";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

const BRAND_SYSTEM_PROMPT = `You are a brand analyst. Given raw text from a company website or social posts, infer and output a structured brand profile in JSON.

Output ONLY valid JSON with this exact structure (no markdown, no code block):
{
  "companyName": "string - company name if evident",
  "voice": {
    "tone": "formal" | "professional" | "friendly" | "playful" | "inspirational",
    "emojiUsage": "none" | "minimal" | "moderate" | "frequent",
    "ctaStyle": "string - how they typically call to action",
    "sentenceLength": "short" | "medium" | "long" | "mixed",
    "vocabulary": ["word1", "word2"],
    "avoidWords": ["word1"],
    "samplePhrases": ["exact phrase 1", "exact phrase 2"]
  },
  "visuals": {
    "primaryColor": "#hex or color name",
    "secondaryColor": "#hex or color name",
    "accentColor": "#hex or null",
    "fontStyle": "modern" | "classic" | "bold" | "minimal",
    "layoutStyle": "clean" | "dynamic" | "minimal" | "rich",
    "logoPlacement": "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center"
  },
  "rawSummary": "2-3 sentence summary of brand personality"
}`;

export async function fetchAndExtractText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; BrandBot/1.0)" },
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  $("script, style, nav, footer").remove();
  const text = convert($.html(), { wordwrap: 130 });
  return text.slice(0, 15000);
}

export async function inferBrandFromText(
  sourceLabel: string,
  text: string
): Promise<Partial<BrandProfile>> {
  if (!process.env.OPENAI_API_KEY) {
    return getFallbackBrand(sourceLabel, text);
  }
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: BRAND_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Source: ${sourceLabel}\n\nText to analyze:\n\n${text.slice(0, 12000)}`,
        },
      ],
      response_format: { type: "json_object" },
    });
    const raw = completion.choices[0]?.message?.content;
    if (!raw) return getFallbackBrand(sourceLabel, text);
    const parsed = JSON.parse(raw) as {
      companyName?: string;
      voice?: BrandVoice;
      visuals?: BrandVisuals;
      rawSummary?: string;
    };
    return {
      companyName: parsed.companyName ?? "Company",
      voice: parsed.voice,
      visuals: parsed.visuals,
      rawSummary: parsed.rawSummary,
      inferredFrom: [sourceLabel],
    };
  } catch {
    return getFallbackBrand(sourceLabel, text);
  }
}

function getFallbackBrand(sourceLabel: string, _text: string): Partial<BrandProfile> {
  return {
    companyName: "Company",
    inferredFrom: [sourceLabel],
    voice: {
      tone: "professional",
      emojiUsage: "minimal",
      ctaStyle: "Direct and action-oriented",
      sentenceLength: "medium",
      vocabulary: [],
      avoidWords: [],
      samplePhrases: [],
    },
    visuals: {
      primaryColor: "#0ea5e9",
      secondaryColor: "#0369a1",
      fontStyle: "modern",
      layoutStyle: "clean",
      logoPlacement: "top-left",
    },
    rawSummary: "Brand inferred from " + sourceLabel + " (default profile).",
  };
}

export function mergeBrandProfiles(profiles: Partial<BrandProfile>[]): BrandProfile {
  const first = profiles[0];
  const companyName =
    profiles.map((p) => p.companyName).find(Boolean) || first?.companyName || "Company";
  const voice = first?.voice ?? {
    tone: "professional",
    emojiUsage: "minimal",
    ctaStyle: "Learn more",
    sentenceLength: "medium",
    vocabulary: [],
    avoidWords: [],
    samplePhrases: [],
  };
  const visuals = first?.visuals ?? {
    primaryColor: "#0ea5e9",
    secondaryColor: "#0369a1",
    fontStyle: "modern",
    layoutStyle: "clean",
    logoPlacement: "top-left",
  };
  const inferredFrom = profiles.flatMap((p) => p.inferredFrom ?? []);
  return {
    companyName,
    voice,
    visuals,
    inferredFrom,
    rawSummary: first?.rawSummary,
  };
}
