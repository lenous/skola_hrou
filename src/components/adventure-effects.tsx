"use client";

import Image from "next/image";

export function AnswerReaction({ avatar, correct }: { avatar: string; correct: boolean }) {
  return (
    <div className={`answer-reaction ${correct ? "answer-reaction-correct" : "answer-reaction-try"}`} role="status">
      <span className="answer-reaction-avatar" aria-hidden>{avatar}</span>
      <span>
        <strong className="block">{correct ? "Jupí, správně!" : "Už známe řešení!"}</strong>
        <span className="text-xs font-bold">{correct ? "Výprava se rozzářila." : "Společně to zvládneme."}</span>
      </span>
      <span className="answer-reaction-sparkles" aria-hidden>{correct ? "✨⭐" : "💡💛"}</span>
    </div>
  );
}

export function AdventureTravel({
  image,
  avatar,
  vehicle,
  message,
  nextStep,
}: {
  image: string;
  avatar: string;
  vehicle: string;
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
          <div className="adventure-traveler"><span>{avatar}</span><span>{vehicle}</span></div>
        </div>
        <h2 className="mt-5 text-2xl font-black sm:text-4xl">{message}</h2>
        <p className="mt-2 font-bold text-white/85">Chystáme výzvu {nextStep} z 5…</p>
        <div className="adventure-travel-progress mx-auto mt-5 h-2 max-w-sm overflow-hidden rounded-full bg-white/25" aria-hidden><span /></div>
      </div>
    </div>
  );
}
