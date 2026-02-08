import React from "react";
import type { Metadata } from "next";
import { Search, Play, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "About | Hoppin",
  description:
    "Hoppin is a free platform where creators go live and audiences discover something new.",
};

const steps = [
  {
    icon: Search,
    title: "Discover",
    description:
      "Browse live streams across music, art, gaming, cooking, fitness, talk, and more. Find creators you love.",
  },
  {
    icon: Play,
    title: "Watch",
    description:
      "Tune in to live broadcasts in real time. Enjoy the energy of live content — no recordings, no reruns.",
  },
  {
    icon: Users,
    title: "Connect",
    description:
      "Follow your favorite creators, join live chats, and be part of a community that shares your interests.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-16 py-8">
      {/* Hero */}
      <section className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-5xl">
          About{" "}
          <span className="bg-gradient-to-r from-orange-500 via-hoppin-500 to-purple-600 bg-clip-text text-transparent">
            Hoppin
          </span>
        </h1>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-2xl text-center">
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          Hoppin is a free platform where creators go live and audiences discover
          something new. Music, art, gaming, cooking, fitness, talk — whatever
          you&apos;re into, someone&apos;s live right now.
        </p>
      </section>

      {/* How it works */}
      <section>
        <h2 className="mb-8 text-center text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          How It Works
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} padding>
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-hoppin-500/10">
                    <Icon className="h-6 w-6 text-hoppin-500" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {step.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* For Creators */}
      <section className="mx-auto max-w-2xl text-center">
        <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          For Creators
        </h2>
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          Go live in minutes. Build your audience. No fees, no gatekeepers.
        </p>
        <div className="mt-8">
          <Button variant="primary" size="lg" href="/dashboard">
            Start Streaming
          </Button>
        </div>
      </section>
    </div>
  );
}
