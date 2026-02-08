import { NextRequest, NextResponse } from "next/server";
import type { BrandProfile } from "@/types/brand";
import type { ContentPlanEntry, GeneratedPost } from "@/types/content";
import { generateVariations } from "@/lib/post-generator";
import { runFeedbackRounds } from "@/lib/feedback-loop";

const DEFAULT_VARIATION_COUNT = 3;
const FEEDBACK_ROUNDS = 2;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      brand,
      planEntry,
      variationCount = DEFAULT_VARIATION_COUNT,
      runFeedback = true,
      generateImage = true,
    } = body as {
      brand: BrandProfile;
      planEntry: ContentPlanEntry;
      variationCount?: number;
      runFeedback?: boolean;
      generateImage?: boolean;
    };

    if (!brand || !planEntry) {
      return NextResponse.json(
        { error: "brand and planEntry are required" },
        { status: 400 }
      );
    }

    let posts: GeneratedPost[] = await generateVariations(
      brand,
      planEntry,
      Math.min(variationCount, 5),
      !!generateImage
    );

    if (runFeedback) {
      posts = await runFeedbackRounds(brand, posts, FEEDBACK_ROUNDS);
    }

    return NextResponse.json({ posts });
  } catch (e) {
    console.error("Generate API error:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 }
    );
  }
}
