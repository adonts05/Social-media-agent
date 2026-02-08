"use client";

import { useState } from "react";
import type { BrandProfile } from "@/types/brand";
import type { ContentPlanEntry, GeneratedPost } from "@/types/content";
import { cn } from "@/lib/utils";
import { RefreshCw, ThumbsUp, Edit3 } from "lucide-react";
import Image from "next/image";

interface PostVariationsProps {
  brand: BrandProfile | null;
  posts: GeneratedPost[];
  selectedEntry: ContentPlanEntry | null;
  onPostsChange: (posts: GeneratedPost[]) => void;
}

export function PostVariations({
  brand,
  posts,
  selectedEntry,
  onPostsChange,
}: PostVariationsProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editTone, setEditTone] = useState("");
  const [editWording, setEditWording] = useState("");
  const [editCta, setEditCta] = useState("");
  const [editLayout, setEditLayout] = useState("");
  const [regeneratePrompt, setRegeneratePrompt] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const selectedPost = posts.find((p) => p.id === selectedPostId);
  const editingPost = posts.find((p) => p.id === editingPostId);

  const applyFeedback = async (
    post: GeneratedPost,
    humanFeedback: { edits?: Record<string, string>; regenerateRequest?: string }
  ) => {
    if (!brand) return;
    setFeedbackLoading(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          post,
          humanFeedback,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const updated = data.post as GeneratedPost;
      onPostsChange(
        posts.map((p) => (p.id === post.id ? updated : p))
      );
      setEditingPostId(null);
      setEditTone("");
      setEditWording("");
      setEditCta("");
      setEditLayout("");
      setRegeneratePrompt("");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Update failed");
    } finally {
      setFeedbackLoading(false);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-[var(--muted-foreground)]">
        <p>Select a content plan item and click &quot;Generate variations&quot;.</p>
        <p className="text-sm mt-1">
          Each run creates 3 variations and runs 2 agentic feedback rounds.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className={cn(
              "rounded-xl border overflow-hidden transition-all",
              selectedPostId === post.id
                ? "border-brand-500 ring-2 ring-brand-500/30"
                : "border-[var(--border)] bg-[var(--muted)]/30"
            )}
          >
            {/* Preview card */}
            <div
              className={cn(
                "relative bg-[var(--card)]",
                post.platform === "instagram" ? "preview-instagram" : "preview-linkedin",
                "max-h-[280px] flex items-center justify-center overflow-hidden"
              )}
            >
              {post.imageUrl ? (
                <div className="relative w-full h-full min-h-[200px]">
                  <Image
                    src={post.imageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                    sizes="(max-width: 400px) 100vw, 300px"
                  />
                  <div
                    className="absolute inset-0 flex items-center justify-center bg-black/40"
                    style={{
                      padding: "1rem",
                    }}
                  >
                    <p
                      className="text-white font-bold text-center drop-shadow-lg"
                      style={{
                        fontSize: "clamp(1rem, 4vw, 1.5rem)",
                        lineHeight: 1.2,
                        textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                      }}
                    >
                      {post.overlayText}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <p className="text-white font-bold text-lg">{post.overlayText}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-2">
                    No image (add OPENAI_API_KEY for DALL·E)
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  setSelectedPostId(selectedPostId === post.id ? null : post.id)
                }
                className={cn(
                  "absolute top-2 right-2 rounded-full p-1.5 transition-colors",
                  selectedPostId === post.id
                    ? "bg-brand-500 text-white"
                    : "bg-black/50 text-white hover:bg-black/70"
                )}
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2">
              <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">
                {post.caption}
              </p>
              {post.feedbackScores && (
                <div className="flex flex-wrap gap-1">
                  <span className="text-xs px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300">
                    Score: {post.feedbackScores.overall}/10
                  </span>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPostId(editingPostId === post.id ? null : post.id);
                    if (editingPostId !== post.id) {
                      setEditTone("");
                      setEditWording("");
                      setEditCta("");
                      setEditLayout("");
                      setRegeneratePrompt("");
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected post detail */}
      {selectedPost && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-4">
          <h3 className="font-medium text-white mb-2">Selected variation</h3>
          <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-wrap">
            {selectedPost.caption}
          </p>
          {selectedPost.hashtags.length > 0 && (
            <p className="text-sm text-brand-400 mt-2">
              {selectedPost.hashtags.join(" ")}
            </p>
          )}
          {selectedPost.feedbackScores?.critique && (
            <p className="text-xs text-[var(--muted-foreground)] mt-2 italic">
              Review: {selectedPost.feedbackScores.critique}
            </p>
          )}
        </div>
      )}

      {/* Human-in-the-loop edit panel */}
      {editingPost && (
        <div className="rounded-xl border border-brand-500/50 bg-brand-500/5 p-4 space-y-4">
          <h3 className="font-medium text-white">Suggest edits (human-in-the-loop)</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={editTone}
              onChange={(e) => setEditTone(e.target.value)}
              placeholder="Tone (e.g. more playful)"
              className="rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-white placeholder:text-gray-500"
            />
            <input
              type="text"
              value={editWording}
              onChange={(e) => setEditWording(e.target.value)}
              placeholder="Wording change"
              className="rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-white placeholder:text-gray-500"
            />
            <input
              type="text"
              value={editCta}
              onChange={(e) => setEditCta(e.target.value)}
              placeholder="CTA (e.g. Register today)"
              className="rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-white placeholder:text-gray-500"
            />
            <input
              type="text"
              value={editLayout}
              onChange={(e) => setEditLayout(e.target.value)}
              placeholder="Layout preference"
              className="rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-white placeholder:text-gray-500"
            />
          </div>
          <div>
            <input
              type="text"
              value={regeneratePrompt}
              onChange={(e) => setRegeneratePrompt(e.target.value)}
              placeholder="Or describe full change for regeneration"
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-white placeholder:text-gray-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                applyFeedback(editingPost, {
                  edits:
                    editTone || editWording || editCta || editLayout
                      ? { tone: editTone, wording: editWording, cta: editCta, layout: editLayout }
                      : undefined,
                })
              }
              disabled={
                feedbackLoading ||
                (!regeneratePrompt && !editTone && !editWording && !editCta && !editLayout)
              }
              className="flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium py-2 px-4 text-sm disabled:opacity-50"
            >
              {feedbackLoading ? (
                "Updating…"
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Apply edits
                </>
              )}
            </button>
            {regeneratePrompt && (
              <button
                type="button"
                onClick={() =>
                  applyFeedback(editingPost, { regenerateRequest: regeneratePrompt })
                }
                disabled={feedbackLoading}
                className="flex items-center gap-2 rounded-lg border border-brand-500 text-brand-400 hover:bg-brand-500/10 font-medium py-2 px-4 text-sm disabled:opacity-50"
              >
                Regenerate from description
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingPostId(null)}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
