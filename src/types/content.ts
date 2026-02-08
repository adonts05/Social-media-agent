export type Platform = "linkedin" | "instagram" | "both";
export type PostIntent =
  | "announce_product"
  | "promote_hackathon"
  | "announce_partnership"
  | "promote_track_demo"
  | "announce_winners"
  | "announce_speakers"
  | "event_promo"
  | "custom";

export interface ContentPlanEntry {
  id: string;
  intent: PostIntent;
  platform: Platform;
  title?: string;
  description?: string;
  date?: string;
  tone?: string;
  cta?: string;
  ragContent?: {
    speakerNames?: string[];
    prizeAnnouncements?: string[];
    imagesToInclude?: string[];
    customCopy?: string;
  };
}

export interface GeneratedPost {
  id: string;
  planEntryId: string;
  variationIndex: number;
  caption: string;
  hashtags: string[];
  overlayText: string;
  imagePrompt: string;
  imageUrl?: string;
  imageBase64?: string;
  platform: Platform;
  feedbackScores?: FeedbackScores;
  revisionNumber: number;
}

export interface FeedbackScores {
  brandConsistency: number;
  messageClarity: number;
  ctaEffectiveness: number;
  textReadability: number;
  overall: number;
  critique?: string;
}

export interface HumanFeedback {
  selectedPostId?: string;
  edits?: {
    tone?: string;
    wording?: string;
    cta?: string;
    layout?: string;
  };
  regenerateRequest?: string;
}
