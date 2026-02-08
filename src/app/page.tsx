"use client";

import { useState } from "react";
import { BrandSetup } from "@/components/BrandSetup";
import { ContentPlanEditor } from "@/components/ContentPlanEditor";
import { PostVariations } from "@/components/PostVariations";
import type { BrandProfile } from "@/types/brand";
import type { ContentPlanEntry, GeneratedPost } from "@/types/content";
import { Megaphone, Layout, Sparkles } from "lucide-react";

export default function Home() {
  const [brand, setBrand] = useState<BrandProfile | null>(null);
  const [planEntries, setPlanEntries] = useState<ContentPlanEntry[]>([
    {
      id: "demo-1",
      intent: "promote_hackathon",
      platform: "both",
      title: "Hack-Nation 2025 – The Super Bowl of Hackathons",
      description:
        "Join us for our biggest hackathon yet. We're tying in the excitement of Super Bowl and Olympic season – build the next big thing while the world watches the games.",
      cta: "Register now",
      ragContent: {
        prizeAnnouncements: ["$10k in prizes", "Olympic-themed tracks", "Demo day with VCs"],
      },
    },
  ]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>("demo-1");
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedEntry = planEntries.find((e) => e.id === selectedEntryId);

  const handleGenerate = async () => {
    if (!brand || !selectedEntry) return;
    setIsGenerating(true);
    setGeneratedPosts([]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          planEntry: selectedEntry,
          variationCount: 3,
          runFeedback: true,
          generateImage: true,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGeneratedPosts(data.posts ?? []);
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--card)]/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-brand-500/20">
            <Megaphone className="w-6 h-6 text-brand-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AI Social Media</h1>
            <p className="text-sm text-[var(--muted-foreground)]">
              Brand-aware content for LinkedIn & Instagram
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 grid gap-8 lg:grid-cols-[1fr,1.2fr]">
        <aside className="space-y-6">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="flex items-center gap-2 font-semibold text-white mb-4">
              <Layout className="w-5 h-5 text-brand-400" />
              Brand & design
            </h2>
            <BrandSetup brand={brand} onBrandChange={setBrand} />
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="flex items-center gap-2 font-semibold text-white mb-4">
              <Sparkles className="w-5 h-5 text-brand-400" />
              Content plan
            </h2>
            <ContentPlanEditor
              entries={planEntries}
              onEntriesChange={setPlanEntries}
              selectedId={selectedEntryId}
              onSelect={setSelectedEntryId}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              canGenerate={!!brand && !!selectedEntry}
            />
          </section>
        </aside>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 min-h-[400px]">
          <h2 className="font-semibold text-white mb-4">Generated posts</h2>
          <PostVariations
            brand={brand}
            posts={generatedPosts}
            selectedEntry={selectedEntry ?? null}
            onPostsChange={setGeneratedPosts}
          />
        </section>
      </main>
    </div>
  );
}
