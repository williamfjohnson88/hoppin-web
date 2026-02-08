"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { ProviderButton } from "@/components/auth/ProviderButton";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await signIn("email", { email, callbackUrl: "/" });
      setEmailSent(true);
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-block text-3xl font-black text-[#FF6B00]">
          HOPPIN
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-zinc-100">
          Welcome to Hoppin
        </h1>
        <p className="mt-2 text-zinc-400">
          Sign in to discover live creators
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="space-y-3">
          <ProviderButton provider="google" />
          <ProviderButton provider="discord" />
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-700" />
          <span className="text-xs uppercase tracking-wider text-zinc-500">or</span>
          <div className="h-px flex-1 bg-zinc-700" />
        </div>

        {emailSent ? (
          <div className="rounded-lg bg-green-500/10 p-4 text-center">
            <p className="font-medium text-green-400">Check your email</p>
            <p className="mt-1 text-sm text-zinc-400">
              We sent a magic link to <span className="text-zinc-200">{email}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" className="w-full" loading={loading}>
              Send Magic Link
            </Button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-zinc-500">
        By signing up, you agree to our{" "}
        <Link href="/terms" className="text-zinc-400 underline hover:text-zinc-300">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-zinc-400 underline hover:text-zinc-300">
          Privacy Policy
        </Link>
      </p>
    </div>
  );
}
