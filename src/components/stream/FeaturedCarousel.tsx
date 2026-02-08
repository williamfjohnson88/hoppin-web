"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { StreamCard, type StreamCardStream } from "@/components/stream/StreamCard";

export interface FeaturedCarouselProps {
  streams: StreamCardStream[];
  className?: string;
}

function FeaturedCarousel({ streams, className }: FeaturedCarouselProps) {
  const items = streams.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isPaused = useRef(false);

  const scrollToIndex = useCallback(
    (index: number) => {
      const container = scrollRef.current;
      if (!container) return;

      const child = container.children[index] as HTMLElement | undefined;
      if (child) {
        container.scrollTo({
          left: child.offsetLeft,
          behavior: "smooth",
        });
      }
      setActiveIndex(index);
    },
    []
  );

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      const next = (prev + 1) % items.length;
      scrollToIndex(next);
      return next;
    });
  }, [items.length, scrollToIndex]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      const next = (prev - 1 + items.length) % items.length;
      scrollToIndex(next);
      return next;
    });
  }, [items.length, scrollToIndex]);

  // Auto-advance every 8 seconds
  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      if (!isPaused.current) {
        goNext();
      }
    }, 8_000);

    return () => clearInterval(interval);
  }, [goNext, items.length]);

  // Handle scroll snap detection
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let scrollTimeout: ReturnType<typeof setTimeout>;

    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollLeft = container.scrollLeft;
        const width = container.offsetWidth;
        const newIndex = Math.round(scrollLeft / width);
        if (newIndex !== activeIndex && newIndex >= 0 && newIndex < items.length) {
          setActiveIndex(newIndex);
        }
      }, 100);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, [activeIndex, items.length]);

  if (items.length === 0) return null;

  return (
    <div
      className={cn("relative", className)}
      onMouseEnter={() => {
        isPaused.current = true;
      }}
      onMouseLeave={() => {
        isPaused.current = false;
      }}
    >
      {/* Scrollable track */}
      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory overflow-x-auto scrollbar-hide"
      >
        {items.map((stream) => (
          <div
            key={stream.id}
            className="w-full flex-shrink-0 snap-center px-1"
          >
            <StreamCard stream={stream} variant="featured" />
          </div>
        ))}
      </div>

      {/* Navigation arrows (desktop only) */}
      {items.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70 md:flex"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goNext}
            className="absolute right-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70 md:flex"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {items.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollToIndex(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === activeIndex
                  ? "w-6 bg-hoppin-500"
                  : "w-2 bg-zinc-400 hover:bg-zinc-300 dark:bg-zinc-600 dark:hover:bg-zinc-500"
              )}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export { FeaturedCarousel };
