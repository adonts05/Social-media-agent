import { NextRequest, NextResponse } from "next/server";
import { fetchAndExtractText, inferBrandFromText, mergeBrandProfiles } from "@/lib/brand-analyzer";
import type { BrandProfile } from "@/types/brand";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { websiteUrl, existingPostsText, brandGuidelines } = body as {
      websiteUrl?: string;
      existingPostsText?: string;
      brandGuidelines?: string;
    };

    const profiles: Partial<BrandProfile>[] = [];

    if (websiteUrl && typeof websiteUrl === "string") {
      const text = await fetchAndExtractText(websiteUrl);
      const profile = await inferBrandFromText("Company website", text);
      profiles.push(profile);
    }

    if (existingPostsText && typeof existingPostsText === "string") {
      const profile = await inferBrandFromText(
        "Existing LinkedIn/Instagram posts",
        existingPostsText.slice(0, 12000)
      );
      profiles.push(profile);
    }

    if (brandGuidelines && typeof brandGuidelines === "string") {
      const profile = await inferBrandFromText(
        "Brand/design guidelines",
        brandGuidelines.slice(0, 8000)
      );
      profiles.push(profile);
    }

    if (profiles.length === 0) {
      return NextResponse.json(
        { error: "Provide at least one of: websiteUrl, existingPostsText, brandGuidelines" },
        { status: 400 }
      );
    }

    const merged = mergeBrandProfiles(profiles);
    return NextResponse.json(merged);
  } catch (e) {
    console.error("Brand API error:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Brand analysis failed" },
      { status: 500 }
    );
  }
}
