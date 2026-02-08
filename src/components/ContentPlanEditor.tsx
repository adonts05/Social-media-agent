"use client";

import { useState } from "react";
import type { ContentPlanEntry, Platform, PostIntent } from "@/types/content";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, Play } from "lucide-react";

const INTENT_OPTIONS: { value: PostIntent; label: string }[] = [
  { value: "promote_hackathon", label: "Promote hackathon" },
  { value: "announce_speakers", label: "Announce speakers" },
  { value: "announce_winners", label: "Announce winners" },
  { value: "announce_partnership", label: "Announce partnership" },
  { value: "promote_track_demo", label: "Promote track / demo day" },
  { value: "announce_product", label: "Announce product" },
  { value: "event_promo", label: "Event promo" },
  { value: "custom", label: "Custom" },
];

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "both", label: "Both" },
];

interface ContentPlanEditorProps {
  entries: ContentPlanEntry[];
  onEntriesChange: (entries: ContentPlanEntry[]) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  canGenerate: boolean;
}

export function ContentPlanEditor({
  entries,
  onEntriesChange,
  selectedId,
  onSelect,
  onGenerate,
  isGenerating,
  canGenerate,
}: ContentPlanEditorProps) {
  const addEntry = () => {
    const entry: ContentPlanEntry = {
      id: uuidv4(),
      intent: "promote_hackathon",
      platform: "both",
      title: "",
      description: "",
      cta: "Register now",
      ragContent: {},
    };
    onEntriesChange([...entries, entry]);
    onSelect(entry.id);
  };

  const updateEntry = (id: string, patch: Partial<ContentPlanEntry>) => {
    onEntriesChange(
      entries.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );
  };

  const removeEntry = (id: string) => {
    onEntriesChange(entries.filter((e) => e.id !== id));
    if (selectedId === id) onSelect(entries[0]?.id ?? null);
  };

  const selected = entries.find((e) => e.id === selectedId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-[var(--muted-foreground)]">
          {entries.length} plan item(s)
        </span>
        <button
          type="button"
          onClick={addEntry}
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-sm text-white hover:bg-[var(--border)]"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--muted-foreground)]">
          Add a content plan item (e.g. &quot;Promote hackathon&quot;, &quot;Announce
          winners&quot;) then generate.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <div
              key={e.id}
              className={`rounded-lg border p-3 cursor-pointer transition-colors ${
                selectedId === e.id
                  ? "border-brand-500 bg-brand-500/10"
                  : "border-[var(--border)] bg-[var(--muted)]/50 hover:bg-[var(--muted)]"
              }`}
              onClick={() => onSelect(e.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-white">
                    {INTENT_OPTIONS.find((o) => o.value === e.intent)?.label ?? e.intent}
                  </span>
                  <span className="ml-2 text-xs text-[var(--muted-foreground)]">
                    {PLATFORM_OPTIONS.find((o) => o.value === e.platform)?.label}
                  </span>
                  {e.title && (
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">
                      {e.title}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    removeEntry(e.id);
                  }}
                  className="p-1 text-gray-400 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Intent
            </label>
            <select
              value={selected.intent}
              onChange={(ev) =>
                updateEntry(selected.id, { intent: ev.target.value as PostIntent })
              }
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white"
            >
              {INTENT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Platform
            </label>
            <select
              value={selected.platform}
              onChange={(ev) =>
                updateEntry(selected.id, { platform: ev.target.value as Platform })
              }
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white"
            >
              {PLATFORM_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Title / headline
            </label>
            <input
              type="text"
              value={selected.title ?? ""}
              onChange={(ev) => updateEntry(selected.id, { title: ev.target.value })}
              placeholder="e.g. Hack-Nation 2025 – Super Bowl of Hackathons"
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white placeholder:text-gray-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              Description
            </label>
            <textarea
              value={selected.description ?? ""}
              onChange={(ev) =>
                updateEntry(selected.id, { description: ev.target.value })
              }
              placeholder="Key message, dates, theme (e.g. Super Bowl & Olympics references)"
              rows={2}
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white placeholder:text-gray-500 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
              CTA
            </label>
            <input
              type="text"
              value={selected.cta ?? ""}
              onChange={(ev) => updateEntry(selected.id, { cta: ev.target.value })}
              placeholder="Register now / Learn more"
              className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white placeholder:text-gray-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
                Speakers (comma-separated)
              </label>
              <input
                type="text"
                value={
                  selected.ragContent?.speakerNames?.join(", ") ?? ""
                }
                onChange={(ev) =>
                  updateEntry(selected.id, {
                    ragContent: {
                      ...selected.ragContent,
                      speakerNames: ev.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
                placeholder="Jane Doe, John Smith"
                className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white placeholder:text-gray-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--muted-foreground)] mb-1">
                Prizes / announcements
              </label>
              <input
                type="text"
                value={
                  selected.ragContent?.prizeAnnouncements?.join(", ") ?? ""
                }
                onChange={(ev) =>
                  updateEntry(selected.id, {
                    ragContent: {
                      ...selected.ragContent,
                      prizeAnnouncements: ev.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
                placeholder="$10k prizes, Gold medal track"
                className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 text-sm text-white placeholder:text-gray-500"
              />
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onGenerate}
        disabled={!canGenerate || isGenerating}
        className="w-full rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium py-2.5 px-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          "Generating…"
        ) : (
          <>
            <Play className="w-4 h-4" />
            Generate variations
          </>
        )}
      </button>
    </div>
  );
}
