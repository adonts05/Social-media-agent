import { NextRequest, NextResponse } from "next/server";
import type { BrandProfile } from "@/types/brand";
import type { ContentPlanEntry, GeneratedPost, HumanFeedback } from "@/types/content";
import { improvePostFromFeedback } from "@/lib/feedback-loop";
import {
  generateImageWithDalle,
  generateImagePrompt,
  generateOnePost,
} from "@/lib/post-generator";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { brand, post, humanFeedback } = body as {
      brand: BrandProfile;
      post: GeneratedPost;
      humanFeedback: HumanFeedback;
    };

    if (!brand || !post) {
      return NextResponse.json(
        { error: "brand and post are required" },
        { status: 400 }
      );
    }

    const edits = humanFeedback?.edits;
    const regenerateRequest = humanFeedback?.regenerateRequest;

    let caption = post.caption;
    let overlayText = post.overlayText;
    let hashtags = post.hashtags;

    if (regenerateRequest && typeof regenerateRequest === "string") {
      const planEntry: ContentPlanEntry = {
        id: post.planEntryId,
        intent: "custom",
        platform: post.platform,
        description: regenerateRequest,
        ragContent: { customCopy: caption },
      };
      const newPost = await generateOnePost(brand, planEntry, 0, false);
      caption = newPost.caption;
      overlayText = newPost.overlayText;
      hashtags = newPost.hashtags;
    } else if (edits && (edits.tone || edits.wording || edits.cta || edits.layout)) {
      const fakeFeedback = {
        brandConsistency: 7,
        messageClarity: 7,
        ctaEffectiveness: 7,
        textReadability: 7,
        overall: 7,
        critique: [
          edits.tone && `Adjust tone to be more ${edits.tone}.`,
          edits.wording && `Revise wording: ${edits.wording}.`,
          edits.cta && `Update CTA: ${edits.cta}.`,
          edits.layout && `Layout preference: ${edits.layout}.`,
        ]
          .filter(Boolean)
          .join(" "),
      };
      const improved = await improvePostFromFeedback(brand, post, fakeFeedback);
      caption = improved.caption;
      overlayText = improved.overlayText;
      hashtags = improved.hashtags;
    }

    let imageUrl = post.imageUrl;
    if (edits?.layout || overlayText !== post.overlayText) {
      const planEntry = {
        id: post.planEntryId,
        intent: "custom" as const,
        platform: post.platform,
      };
      const imagePrompt = await generateImagePrompt(brand, planEntry as any, overlayText);
      const url = await generateImageWithDalle(imagePrompt);
      if (url) imageUrl = url;
    }

    const updatedPost: GeneratedPost = {
      ...post,
      id: uuidv4(),
      caption,
      overlayText,
      hashtags,
      imageUrl,
      revisionNumber: post.revisionNumber + 1,
    };

    return NextResponse.json({ post: updatedPost });
  } catch (e) {
    console.error("Feedback API error:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Feedback processing failed" },
      { status: 500 }
    );
  }
}
