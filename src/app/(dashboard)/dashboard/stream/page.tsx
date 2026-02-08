"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Radio, MonitorPlay } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StreamKeyManager } from "@/components/dashboard/StreamKeyManager";
import { StreamSettings } from "@/components/dashboard/StreamSettings";

interface StreamData {
  id: string;
  title: string;
  description: string | null;
  categoryId: string | null;
  tags: string[];
  region: string | null;
  isLive: boolean;
  streamKey: string;
}

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export default function GoLivePage() {
  const { data: session } = useSession();
  const [stream, setStream] = useState<StreamData | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [streamsRes, categoriesRes] = await Promise.all([
          fetch("/api/streams?mine=true"),
          fetch("/api/categories"),
        ]);

        if (streamsRes.ok) {
          const streamsData = await streamsRes.json();
          const myStream = Array.isArray(streamsData)
            ? streamsData[0] ?? null
            : streamsData.streams?.[0] ?? null;
          setStream(myStream);
        }

        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(
            Array.isArray(categoriesData)
              ? categoriesData
              : categoriesData.categories ?? []
          );
        }
      } catch {
        // Silent error in dev
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSaveSettings = useCallback(
    async (data: {
      title: string;
      description: string;
      categoryId: string;
      tags: string[];
      region: string;
    }) => {
      if (!stream) return;
      const res = await fetch(`/api/streams/${stream.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const updated = await res.json();
        setStream(updated);
      }
    },
    [stream]
  );

  const handleRegenerateKey = useCallback(async () => {
    if (!stream) return;
    const res = await fetch(`/api/streams/${stream.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerateKey: true }),
    });
    if (res.ok) {
      const updated = await res.json();
      setStream(updated);
    }
  }, [stream]);

  const handleToggleLive = useCallback(async () => {
    if (!stream) return;
    setToggling(true);
    try {
      const res = await fetch(`/api/streams/${stream.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isLive: !stream.isLive }),
      });
      if (res.ok) {
        const updated = await res.json();
        setStream(updated);
      }
    } finally {
      setToggling(false);
    }
  }, [stream]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="text" className="h-8 w-48" />
        <Skeleton variant="rectangular" className="h-40 w-full" />
        <Skeleton variant="rectangular" className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Go Live"
        subtitle="Manage your stream settings and go live"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Stream Key */}
          <Card>
            <h3 className="mb-4 text-base font-semibold text-zinc-100">
              Stream Key
            </h3>
            <StreamKeyManager
              streamKey={stream?.streamKey ?? ""}
              onRegenerate={handleRegenerateKey}
            />
          </Card>

          {/* Stream Settings */}
          <Card>
            <h3 className="mb-4 text-base font-semibold text-zinc-100">
              Stream Settings
            </h3>
            <StreamSettings
              stream={stream}
              categories={categories}
              onSave={handleSaveSettings}
            />
          </Card>
        </div>

        {/* Preview & Controls */}
        <div className="space-y-6">
          <Card>
            <h3 className="mb-4 text-base font-semibold text-zinc-100">
              Stream Preview
            </h3>
            <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-zinc-700 bg-zinc-900">
              <div className="text-center">
                <MonitorPlay className="mx-auto h-10 w-10 text-zinc-600" />
                <p className="mt-2 text-sm text-zinc-500">
                  {stream?.isLive ? "Stream is active" : "Preview unavailable"}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="mb-4 text-base font-semibold text-zinc-100">
              Stream Control
            </h3>
            <Button
              variant={stream?.isLive ? "danger" : "primary"}
              className="w-full"
              loading={toggling}
              onClick={handleToggleLive}
              disabled={!stream}
            >
              <Radio className="h-4 w-4" />
              {stream?.isLive ? "End Stream" : "Start Stream"}
            </Button>
            {stream?.isLive && (
              <p className="mt-2 text-center text-xs text-green-400">
                You are currently live
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
