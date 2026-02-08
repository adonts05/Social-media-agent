export type ToneLevel = "formal" | "professional" | "friendly" | "playful" | "inspirational";

export interface BrandVoice {
  tone: ToneLevel;
  emojiUsage: "none" | "minimal" | "moderate" | "frequent";
  ctaStyle: string;
  sentenceLength: "short" | "medium" | "long" | "mixed";
  vocabulary: string[];
  avoidWords: string[];
  samplePhrases: string[];
}

export interface BrandVisuals {
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  fontStyle: "modern" | "classic" | "bold" | "minimal";
  layoutStyle: "clean" | "dynamic" | "minimal" | "rich";
  logoPlacement: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
}

export interface BrandProfile {
  companyName: string;
  voice: BrandVoice;
  visuals: BrandVisuals;
  inferredFrom: string[];
  rawSummary?: string;
}
