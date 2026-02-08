"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Sparkles } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AvatarUpload } from "@/components/upload/AvatarUpload";

interface ProfileData {
  username: string;
  displayName: string;
  bio: string;
  image: string | null;
  role: string;
  socialLinks: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    website?: string;
  } | null;
}

export default function SettingsPage() {
  const { data: session, update: updateSession } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Form state
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [twitter, setTwitter] = useState("");
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [website, setWebsite] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      if (!session?.user?.username) return;
      try {
        const res = await fetch(`/api/users/${session.user.username}`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
          setUsername(data.username ?? "");
          setDisplayName(data.displayName ?? "");
          setBio(data.bio ?? "");
          const social = data.socialLinks ?? {};
          setTwitter(social.twitter ?? "");
          setInstagram(social.instagram ?? "");
          setYoutube(social.youtube ?? "");
          setTiktok(social.tiktok ?? "");
          setWebsite(social.website ?? "");
        }
      } catch {
        // Silent
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [session?.user?.username]);

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!session?.user?.username) return;
      setSaving(true);
      setMessage(null);
      try {
        const res = await fetch(`/api/users/${session.user.username}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username,
            displayName,
            bio,
            socialLinks: { twitter, instagram, youtube, tiktok, website },
          }),
        });
        if (res.ok) {
          setMessage("Settings saved successfully.");
          await updateSession();
        } else {
          const err = await res.json();
          setMessage(err.error ?? "Failed to save.");
        }
      } catch {
        setMessage("Failed to save settings.");
      } finally {
        setSaving(false);
      }
    },
    [
      session?.user?.username,
      username,
      displayName,
      bio,
      twitter,
      instagram,
      youtube,
      tiktok,
      website,
      updateSession,
    ]
  );

  const handleBecomeCreator = useCallback(async () => {
    if (!session?.user?.username) return;
    setUpgrading(true);
    try {
      const res = await fetch(`/api/users/${session.user.username}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "CREATOR" }),
      });
      if (res.ok) {
        setMessage("You are now a creator! Redirecting...");
        await updateSession();
        setProfile((prev) => (prev ? { ...prev, role: "CREATOR" } : prev));
      } else {
        const err = await res.json();
        setMessage(err.error ?? "Failed to upgrade.");
      }
    } catch {
      setMessage("Failed to upgrade account.");
    } finally {
      setUpgrading(false);
    }
  }, [session?.user?.username, updateSession]);

  if (loading) {
    return (
      <div>
        <SectionHeader title="Settings" />
        <Card>
          <div className="h-96 animate-pulse rounded-lg bg-zinc-800" />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader title="Settings" subtitle="Manage your profile and account" />

      {/* Avatar & Profile Header */}
      <Card className="mb-6">
        <div className="flex items-center gap-6">
          <AvatarUpload
            currentImage={profile?.image ?? undefined}
            onUpload={(url) => {
              setProfile((prev) => (prev ? { ...prev, image: url } : prev));
              updateSession();
            }}
          />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-zinc-100">
              {displayName || username}
            </p>
            <p className="text-sm text-zinc-400">@{username}</p>
            <Badge variant="category" size="sm" className="mt-1">
              {profile?.role ?? "VIEWER"}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Profile Edit Form */}
      <Card className="mb-6">
        <h3 className="mb-4 text-base font-semibold text-zinc-100">Profile</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="your-username"
            required
          />
          <Input
            label="Display Name"
            name="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your Display Name"
          />
          <div className="w-full">
            <label
              htmlFor="bio"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <h4 className="mb-3 text-sm font-medium text-zinc-300">
              Social Links
            </h4>
            <div className="space-y-3">
              <Input
                label="Twitter"
                name="twitter"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://twitter.com/username"
              />
              <Input
                label="Instagram"
                name="instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/username"
              />
              <Input
                label="YouTube"
                name="youtube"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/@channel"
              />
              <Input
                label="TikTok"
                name="tiktok"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="https://tiktok.com/@username"
              />
              <Input
                label="Website"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yoursite.com"
              />
            </div>
          </div>

          {message && (
            <p
              className={`text-sm ${
                message.includes("success") || message.includes("saved")
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {message}
            </p>
          )}

          <Button type="submit" loading={saving}>
            Save Settings
          </Button>
        </form>
      </Card>

      {/* Become a Creator */}
      {profile?.role === "VIEWER" && (
        <Card>
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-[#FF6B00]/10 p-3">
              <Sparkles className="h-6 w-6 text-[#FF6B00]" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-zinc-100">
                Become a Creator
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                Upgrade your account to start streaming. You will get access to
                the creator dashboard, stream key, and analytics.
              </p>
              <Button
                className="mt-4"
                loading={upgrading}
                onClick={handleBecomeCreator}
              >
                <Sparkles className="h-4 w-4" />
                Become a Creator
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
