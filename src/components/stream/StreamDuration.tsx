"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { cn, formatUptime } from "@/lib/utils";

export interface StreamDurationProps {
  startedAt: string | Date;
  className?: string;
}

function StreamDuration({ startedAt, className }: StreamDurationProps) {
  const [uptime, setUptime] = useState(() => formatUptime(startedAt));

  useEffect(() => {
    setUptime(formatUptime(startedAt));

    const interval = setInterval(() => {
      setUptime(formatUptime(startedAt));
    }, 60_000);

    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-sm text-zinc-400",
        className
      )}
    >
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{uptime}</span>
    </span>
  );
}

export { StreamDuration };
