"use client";

import { useState } from "react";
import type { BrandProfile } from "@/types/brand";
import { Loader2 } from "lucide-react";

interface BrandSetupProps {
  brand: BrandProfile | null;
  onBrandChange: (brand: BrandProfile | null) => void;
}

export function BrandSetup({ brand, onBrandChange }: BrandSetupProps) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [postsText, setPostsText] = useState("");
  const [guidelines, setGuidelines] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!websiteUrl && !postsText && !guidelines) {
      setError("Add at least one: website URL, existing posts text, or brand guidelines.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          websiteUrl: websiteUrl || undefined,
          existingPostsText: postsText || undefined,
          brandGuidelines: guidelines || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      onBrandChange(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">
          Company website URL
        </label>
        <input
          type="url"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="https://hack-nation.io"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">
          Existing posts (paste LinkedIn/Instagram copy)
        </label>
        <textarea
          value={postsText}
          onChange={(e) => setPostsText(e.target.value)}
          placeholder="Paste 2–3 existing post captions to match voice..."
          rows={3}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-1">
          Brand / design guidelines (optional)
        </label>
        <textarea
          value={guidelines}
          onChange={(e) => setGuidelines(e.target.value)}
          placeholder="Colors, tone, do's and don'ts..."
          rows={2}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="button"
        onClick={analyze}
        disabled={loading}
        className="w-full rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium py-2 px-4 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing brand…
          </>
        ) : (
          "Infer brand"
        )}
      </button>
      {brand && (
        <div className="rounded-lg bg-[var(--muted)] p-3 text-sm">
          <p className="font-medium text-white">{brand.companyName}</p>
          <p className="text-[var(--muted-foreground)] mt-1">{brand.rawSummary}</p>
          <p className="text-[var(--muted-foreground)] mt-1">
            Tone: {brand.voice.tone} · CTA: {brand.voice.ctaStyle}
          </p>
        </div>
      )}
    </div>
  );
}
