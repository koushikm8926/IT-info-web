"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Silent looping background video. Sits on top of a poster <Image> in the same frame and
 * fades in once playing, so the hero never waits for it. Visitors who prefer reduced motion
 * keep the poster (and don't download the video) unless they press play.
 */
export function HeroVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  const play = () => {
    // Autoplay can be refused (e.g. low power mode): the poster simply stays.
    ref.current?.play().catch(() => {});
  };

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play();
  }, []);

  const Icon = playing ? Pause : Play;
  return (
    <>
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
        className={cn(
          "absolute inset-0 w-full h-full object-cover transition-opacity duration-700",
          started ? "opacity-100" : "opacity-0",
          className,
        )}
      />
      <button
        type="button"
        onClick={() => (playing ? ref.current?.pause() : play())}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/80 border border-white/25 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Icon className="w-4 h-4" aria-hidden="true" />
      </button>
    </>
  );
}
