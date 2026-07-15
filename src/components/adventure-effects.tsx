"use client";

import Image from "next/image";

export type AdventureGuide = {
  name: string;
  sprite: string;
};

export const ADVENTURE_TRAVEL_DURATION_MS = 1600;

type GuideMood = "idle" | "celebrate" | "encourage" | "travel";

export function AnimatedGuide({
  guide,
  mood = "idle",
  className = "",
  decorative = false,
}: {
  guide: AdventureGuide;
  mood?: GuideMood;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <span
      className={`animated-guide animated-guide-${mood} ${className}`}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `${guide.name}, animovaný průvodce`}
      aria-hidden={decorative || undefined}
    >
      <span
        className="animated-guide-sprite"
        style={{ backgroundImage: `url("${guide.sprite}")` }}
        aria-hidden
      />
    </span>
  );
}

export function SceneGuide({
  guide,
  avatar,
  message,
}: {
  guide: AdventureGuide;
  avatar: string;
  message: string;
}) {
  return (
    <div className="scene-guide">
      <AnimatedGuide guide={guide} className="scene-guide-character" />
      <div className="scene-guide-bubble">
        <span aria-hidden>{avatar}</span>
        <span>{message}</span>
      </div>
    </div>
  );
}

export function AnswerReaction({
  avatar,
  correct,
  guide,
}: {
  avatar: string;
  correct: boolean;
  guide: AdventureGuide;
}) {
  return (
    <div className={`answer-reaction ${correct ? "answer-reaction-correct" : "answer-reaction-try"}`} aria-hidden>
      <AnimatedGuide guide={guide} mood={correct ? "celebrate" : "encourage"} className="answer-reaction-guide" />
      <span>
        <strong className="block">{correct ? "Jupí, správně!" : "Už známe řešení!"}</strong>
        <span className="text-xs font-bold">{correct ? `${guide.name} slaví s tebou.` : `${guide.name} ti fandí dál.`}</span>
      </span>
      <span className="answer-reaction-player" aria-label="Tvoje postavička">{avatar}</span>
    </div>
  );
}

export function AdventureTravel({
  image,
  avatar,
  vehicle,
  guide,
  message,
  nextStep,
}: {
  image: string;
  avatar: string;
  vehicle: string;
  guide: AdventureGuide;
  message: string;
  nextStep: number;
}) {
  return (
    <div className="adventure-travel" role="status" aria-live="polite" aria-label={`${message}. Přesun k výzvě ${nextStep}.`}>
      <Image src={image} alt="" fill sizes="100vw" className="adventure-travel-image object-cover" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/55 to-slate-950/80" />
      <div className="adventure-travel-stars" aria-hidden><span>✨</span><span>⭐</span><span>✨</span></div>
      <div className="relative z-10 w-full max-w-2xl px-6 text-center text-white">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-200">Další část výpravy</p>
        <div className="adventure-travel-track mt-5" aria-hidden>
          <div className="adventure-traveler">
            <AnimatedGuide guide={guide} mood="travel" className="adventure-travel-guide" decorative />
            <span className="adventure-travel-player">{avatar}</span>
            <span className="adventure-travel-vehicle">{vehicle}</span>
          </div>
        </div>
        <h2 className="mt-5 text-2xl font-black sm:text-4xl">{message}</h2>
        <p className="mt-2 font-bold text-white/85">Chystáme výzvu {nextStep} z 5…</p>
        <div className="adventure-travel-progress mx-auto mt-5 h-2 max-w-sm overflow-hidden rounded-full bg-white/25" aria-hidden><span /></div>
      </div>
    </div>
  );
}
