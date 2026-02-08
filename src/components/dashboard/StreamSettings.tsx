"use client";

import React, { useState, useCallback } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { REGIONS } from "@/lib/constants";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface StreamData {
  id: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  tags: string[];
  region: string | null;
}

export interface StreamSettingsProps {
  stream: StreamData | null;
  categories: CategoryOption[];
  onSave: (data: {
    title: string;
    description: string;
    categoryId: string;
    tags: string[];
    region: string;
  }) => Promise<void>;
}

export function StreamSettings({
  stream,
  categories,
  onSave,
}: StreamSettingsProps) {
  const [title, setTitle] = useState(stream?.title ?? "");
  const [description, setDescription] = useState(stream?.description ?? "");
  const [categoryId, setCategoryId] = useState(stream?.categoryId ?? "");
  const [tags, setTags] = useState<string[]>(stream?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [region, setRegion] = useState(stream?.region ?? "NA");
  const [saving, setSaving] = useState(false);

  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const regionOptions = REGIONS.map((r) => ({
    value: r.value,
    label: r.label,
  }));

  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
        e.preventDefault();
        const newTag = tagInput.trim().toLowerCase();
        if (!tags.includes(newTag) && tags.length < 10) {
          setTags((prev) => [...prev, newTag]);
        }
        setTagInput("");
      }
      if (e.key === "Backspace" && !tagInput && tags.length > 0) {
        setTags((prev) => prev.slice(0, -1));
      }
    },
    [tagInput, tags]
  );

  const removeTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await onSave({ title, description, categoryId, tags, region });
      } finally {
        setSaving(false);
      }
    },
    [title, description, categoryId, tags, region, onSave]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Title"
        name="title"
        placeholder="Stream title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <div className="w-full">
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-zinc-300"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          placeholder="What is your stream about?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="input-field resize-none"
        />
      </div>

      <Select
        label="Category"
        name="categoryId"
        placeholder="Select a category"
        options={categoryOptions}
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
      />

      <div className="w-full">
        <label className="mb-1.5 block text-sm font-medium text-zinc-300">
          Tags
        </label>
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 focus-within:border-[#FF6B00] focus-within:shadow-[0_0_0_2px_rgba(255,107,0,0.15)]">
          {tags.map((tag) => (
            <Badge key={tag} variant="tag" size="sm">
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1 hover:text-red-400"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder={tags.length === 0 ? "Add tags (comma-separated)" : ""}
            className="min-w-[120px] flex-1 bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
          />
        </div>
        <p className="mt-1.5 text-xs text-zinc-500">
          Press Enter or comma to add. Max 10 tags.
        </p>
      </div>

      <Select
        label="Region"
        name="region"
        options={regionOptions}
        value={region}
        onChange={(e) => setRegion(e.target.value)}
      />

      <Button type="submit" loading={saving}>
        Save Settings
      </Button>
    </form>
  );
}
