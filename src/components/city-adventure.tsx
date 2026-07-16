"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatedGuide,
  SceneGuide,
  type AdventureGuide,
} from "@/components/adventure-effects";
import { selectCityChallenges } from "@/data/city-challenges";
import { completedChallengesLabel, getAdventureSettings, getDisplayedAdventureOptions } from "@/lib/adventure";
import { calculateRewards } from "@/lib/game";
import type { GameState, SessionOutcome } from "@/types/game";

type CityAdventureProps = {
  state: GameState;
  topic: string;
  stopIndex: number;
  progressAtStart: number;
  onBack: () => void;
  onComplete: (outcome: SessionOutcome) => void;
};

const scenes: Record<string, { name: string; background: string; icons: string[]; guide: string }> = {
  zvířata: {
    name: "Zvířecí park",
    background: "from-emerald-200 via-lime-100 to-sky-200",
    icons: ["🌳", "🦊", "🦔", "🦋", "🐦", "🌼"],
    guide: "Najdi, jak zvířata žijí a co potřebují.",
  },
  rostliny: {
    name: "Městská zahrada",
    background: "from-lime-200 via-emerald-50 to-amber-100",
    icons: ["🌻", "🌳", "🌱", "🍎", "🐝", "🌷"],
    guide: "Pomoz zahradnici probudit celou zahradu.",
  },
  "roční období": {
    name: "Náměstí čtyř ročních období",
    background: "from-sky-200 via-amber-100 to-pink-200",
    icons: ["🌷", "☀️", "🍂", "❄️", "🧣", "🏖️"],
    guide: "Projeď jarem, létem, podzimem i zimou.",
  },
  tělo: {
    name: "Laboratoř lidského těla",
    background: "from-rose-200 via-pink-50 to-violet-200",
    icons: ["🧠", "🫀", "🫁", "🦴", "💪", "👁️"],
    guide: "Odhal, jak spolupracuje celé naše tělo.",
  },
  kalendář: {
    name: "Hodinová věž",
    background: "from-indigo-200 via-sky-100 to-amber-100",
    icons: ["📅", "⏰", "🌞", "🌙", "⌛", "🕰️"],
    guide: "Srovnej dny, měsíce a části dne.",
  },
  počasí: {
    name: "Meteorologická stanice",
    background: "from-sky-300 via-cyan-100 to-slate-200",
    icons: ["☀️", "🌧️", "🌈", "💨", "⛈️", "🌡️"],
    guide: "Staň se městským lovcem počasí.",
  },
  bezpečnost: {
    name: "Bezpečná křižovatka",
    background: "from-amber-200 via-orange-100 to-sky-200",
    icons: ["🚦", "🚸", "🚲", "🦺", "🛑", "🚑"],
    guide: "Doveď obyvatele bezpečně přes město.",
  },
};

const scenePositions = [
  "left-[6%] bottom-[12%]",
  "left-[23%] top-[20%]",
  "left-[42%] bottom-[10%]",
  "right-[35%] top-[17%]",
  "right-[17%] bottom-[12%]",
  "right-[4%] top-[24%]",
];

const citySceneImages = [
  "/scenes/city/city-1.webp",
  "/scenes/city/city-2.webp",
  "/scenes/city/city-3.webp",
  "/scenes/city/city-4.webp",
  "/scenes/city/city-5.webp",
];

const cityGuide: AdventureGuide = {
  name: "Sova Rozárka",
  sprite: "/characters/city-owl-sprite.webp",
};

export default function CityAdventure({
  state,
  topic,
  stopIndex,
  progressAtStart,
  onBack,
  onComplete,
}: CityAdventureProps) {
  const tripKey = `prvouka:${topic}`;
  const trip = state.topicTrips?.[tripKey] ?? 0;
  const subjectStats = state.bySubject.prvouka;
  const settings = getAdventureSettings(state.profile.grade, subjectStats.attempted, subjectStats.correct);
  const challenges = useMemo(
    () => selectCityChallenges(topic, trip, settings.count, settings.maxDifficulty),
    [settings.count, settings.maxDifficulty, topic, trip],
  );
  const scene = scenes[topic] ?? {
    name: "Město objevů",
    background: "from-sky-200 via-emerald-100 to-amber-100",
    icons: ["🏙️", "🔎", "🌳", "🚲", "📚", "⭐"],
    guide: "Prozkoumej město a objev něco nového.",
  };
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [sequence, setSequence] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [answers, setAnswers] = useState<SessionOutcome["answers"]>([]);
  const [result, setResult] = useState<SessionOutcome | null>(null);
  const startedAt = useRef(0);
  const completionSent = useRef(false);
  const answerLocked = useRef(false);
  const sequenceRef = useRef<string[]>([]);
  const advanceTimeout = useRef<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const challenge = challenges[index];

  useEffect(() => {
    if (result || !challenge) return;
    const frame = window.requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      if (index > 0) headingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [challenge, index, result]);

  useEffect(() => {
    startedAt.current = Date.now();
    return () => {
      if (advanceTimeout.current !== null) window.clearTimeout(advanceTimeout.current);
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    const frame = window.requestAnimationFrame(() => resultHeadingRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [result]);

  if (!challenge) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 text-center">
        <button className="secondary-button" onClick={onBack}>← Zpět na mapu</button>
        <section className="soft-card mt-6 p-8">
          <div className="text-6xl">🚧</div>
          <h1 className="mt-4 text-2xl font-black">Tahle městská trasa se právě staví.</h1>
        </section>
      </main>
    );
  }

  if (result) {
    const correctCount = result.answers.filter((answer) => answer.correct).length;
    const percent = Math.round((correctCount / result.answers.length) * 100);
    const unlockedNext = stopIndex === progressAtStart;

    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <section className="city-result soft-card overflow-hidden text-center" role="status" aria-live="polite">
          <div className={`relative overflow-hidden bg-gradient-to-br ${scene.background} px-6 py-10 sm:py-14`}>
            <div className="city-celebration absolute inset-0" aria-hidden>
              <span className="absolute left-[8%] top-[15%] text-4xl">🎈</span>
              <span className="absolute right-[10%] top-[22%] text-4xl">✨</span>
              <span className="absolute bottom-[12%] left-[20%] text-4xl">⭐</span>
              <span className="absolute bottom-[16%] right-[18%] text-4xl">🎉</span>
            </div>
            <div className="relative z-10">
              <div className="result-character-pair">
                <AnimatedGuide guide={cityGuide} mood="celebrate" className="result-guide-character" />
                <div className="city-result-avatar grid size-24 place-items-center rounded-full border-4 border-white bg-white/80 text-6xl shadow-xl">{state.profile.avatar}</div>
              </div>
              <p className="eyebrow mt-5">Tramvaj dojela do cíle</p>
              <h1 ref={resultHeadingRef} tabIndex={-1} className="text-3xl font-black outline-none sm:text-4xl">{percent === 100 ? "Městský mistr poznání!" : percent >= 60 ? "Skvělá objevitelská jízda!" : "Nové objevy jsou tvoje!"}</h1>
              <p className="mt-2 font-bold text-slate-700">{completedChallengesLabel(challenges.length)} na téma {topic}.</p>
            </div>
          </div>
          <div className="p-6 sm:p-9">
            <div className="grid grid-cols-3 gap-3">
              <ResultStat value={`${correctCount}/${challenges.length}`} label="správně" />
              <ResultStat value={`+${result.stars}`} label="hvězdiček" />
              <ResultStat value={`+${result.coins}`} label="mincí" />
            </div>
            {unlockedNext && (
              <div className="city-unlock mt-6 rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-left text-white shadow-xl" role="status">
                <span className="mr-3 text-3xl" aria-hidden>🔓</span>
                <strong>{stopIndex === 6 ? "Celé Město poznání je dokončené!" : `Odemkla se zastávka ${stopIndex + 2}!`}</strong>
                <span className="ml-2" aria-hidden>✨</span>
              </div>
            )}
            <button className="primary-button mt-7 w-full" onClick={onBack}>Ukázat posun na mapě →</button>
          </div>
        </section>
      </main>
    );
  }

  const routeStep = challenges.length > 1 ? 88 / (challenges.length - 1) : 0;
  const tramLeft = 6 + index * routeStep;
  const sceneImage = citySceneImages[(index + stopIndex) % citySceneImages.length];
  const displayedOptions = getDisplayedAdventureOptions(challenge);
  const visualIcons = [...challenge.options.map((option) => option.icon), scene.icons[(index + 4) % scene.icons.length], scene.icons[(index + 5) % scene.icons.length]];

  const finish = (answerSet: SessionOutcome["answers"], minutes: number) => {
    const correctCount = answerSet.filter((answer) => answer.correct).length;
    const rewards = calculateRewards(correctCount, answerSet.length);
    const outcome: SessionOutcome = {
      answers: answerSet,
      ...rewards,
      minutes,
    };
    if (!completionSent.current) {
      completionSent.current = true;
      onComplete(outcome);
    }
    setResult(outcome);
  };

  const submitAnswer = (submittedAnswer: string | string[]) => {
    if (answerLocked.current || answered) return;
    answerLocked.current = true;
    const isCorrect = challenge.kind === "sequence"
      ? Array.isArray(submittedAnswer)
        && challenge.answer.length === submittedAnswer.length
        && challenge.answer.every((step, stepIndex) => step === submittedAnswer[stepIndex])
      : typeof submittedAnswer === "string" && submittedAnswer === challenge.answer;
    if (typeof submittedAnswer === "string") setChoice(submittedAnswer);
    else setSequence(submittedAnswer);
    setCorrect(isCorrect);
    setAnswered(true);
    const nextAnswers = [...answers, { questionId: challenge.id, subject: "prvouka" as const, topic: challenge.topic, correct: isCorrect }];
    setAnswers(nextAnswers);
    advanceTimeout.current = window.setTimeout(() => {
      advanceTimeout.current = null;
      if (index === challenges.length - 1) {
        const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));
        finish(nextAnswers, minutes);
        return;
      }
      setIndex((current) => current + 1);
      setChoice("");
      setSequence([]);
      sequenceRef.current = [];
      setAnswered(false);
      setCorrect(false);
      answerLocked.current = false;
    }, isCorrect ? 900 : 2500);
  };

  const chooseSequenceStep = (label: string) => {
    if (answerLocked.current || answered || sequenceRef.current.includes(label)) return;
    const nextSequence = [...sequenceRef.current, label];
    sequenceRef.current = nextSequence;
    setSequence(nextSequence);
    if (nextSequence.length === challenge.options.length) submitAnswer(nextSequence);
  };

  const undoSequenceStep = () => {
    const nextSequence = sequenceRef.current.slice(0, -1);
    sequenceRef.current = nextSequence;
    setSequence(nextSequence);
  };

  return (
    <main className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-10">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
        <button className="secondary-button px-3 py-2 text-sm sm:px-4 sm:text-base" onClick={onBack}>← Mapa</button>
        <div className="max-w-[65%] rounded-full bg-white px-3 py-2 text-center text-xs font-black text-violet-700 shadow-sm sm:px-4 sm:text-sm">{scene.name} · {index + 1}/{challenges.length}</div>
      </div>

      <section className="city-route soft-card relative mb-3 overflow-hidden px-3 pb-3 pt-11 sm:mb-5 sm:px-4 sm:pb-4 sm:pt-12" aria-label={`Trasa tramvaje, zastávka ${index + 1} z ${challenges.length}`}>
        <div className="absolute left-[6%] right-[6%] top-[3.75rem] h-2 rounded-full bg-slate-200 sm:top-16" />
        <div className="absolute left-[6%] top-[3.75rem] h-2 rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-700 sm:top-16" style={{ width: `${index * routeStep}%` }} />
        <div className="city-tram absolute top-4 -translate-x-1/2 text-3xl transition-all duration-700 sm:top-5 sm:text-4xl" style={{ left: `${tramLeft}%` }} aria-hidden>🚋</div>
        <div className="relative flex justify-between">
          {challenges.map((item, stop) => (
            <div key={item.id} className="flex w-10 flex-col items-center gap-2 text-center sm:w-12">
              <span className={`grid size-8 place-items-center rounded-full border-4 border-white text-xs font-black shadow ${stop < index ? "bg-emerald-500 text-white" : stop === index ? "city-station-current bg-amber-400 text-amber-950" : "bg-slate-200 text-slate-500"}`}>{stop < index ? "✓" : stop + 1}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="soft-card overflow-hidden">
        <div className={`city-scene relative min-h-36 overflow-hidden bg-gradient-to-br ${scene.background} sm:min-h-48`} role="img" aria-label={`Animovaná scéna: ${scene.name}`}>
          <Image src={sceneImage} alt="" fill sizes="(max-width: 768px) 100vw, 896px" className="adventure-scene-image object-cover" aria-hidden />
          <div className="absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/65 via-slate-900/10 to-white/5" />
          {visualIcons.map((icon, iconIndex) => (
            <span key={`${icon}-${iconIndex}`} className={`city-scene-icon city-scene-icon-${iconIndex + 1} absolute ${scenePositions[iconIndex]} text-3xl drop-shadow-md sm:text-5xl`} aria-hidden>{icon}</span>
          ))}
          {!answered && <SceneGuide guide={cityGuide} avatar={state.profile.avatar} message={`Výzva ${index + 1} začíná!`} />}
          {answered && <AnimatedGuide guide={cityGuide} mood={correct ? "celebrate" : "encourage"} className="scene-answer-character" decorative />}
        </div>

        <div key={challenge.id} className="question-content p-5 sm:p-9">
          <p className="eyebrow">{challenge.title}</p>
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-black leading-snug outline-none sm:text-3xl">{challenge.prompt}</h1>

          {challenge.kind === "choice" ? (
            <>
              <p className="mt-3 text-sm font-bold text-violet-700">Klepni na odpověď. Další otázka přijde sama.</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2" role="group" aria-label="Možnosti odpovědi">
                {displayedOptions.map((option) => {
                  const selected = choice === option.label;
                  const isAnswer = answered && option.label === challenge.answer;
                  const wrongChoice = answered && selected && !isAnswer;
                  return (
                    <button
                      key={option.label}
                      className={`city-answer answer-button ${selected ? "chosen" : ""} ${isAnswer ? "correct" : ""} ${wrongChoice ? "wrong" : ""}`}
                      disabled={answered}
                      onClick={() => submitAnswer(option.label)}
                      aria-pressed={selected}
                    >
                      <span className="text-2xl sm:text-3xl" aria-hidden>{option.icon}</span>
                      <span>{option.label}</span>
                      {isAnswer && <span className="ml-auto" aria-label="Správně">✓</span>}
                      {wrongChoice && <span className="ml-auto" aria-label="Nesprávně">×</span>}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-5 sm:mt-7">
              <p className="font-black text-violet-800">Klikni na všechny kroky ve správném pořadí:</p>
              <div className="mt-3 flex min-h-20 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50 p-3" aria-live="polite">
                {sequence.length === 0 && <span className="text-sm font-bold text-slate-400">Tady se objeví tvoje pořadí…</span>}
                {sequence.map((step, stepIndex) => {
                  const option = challenge.options.find((item) => item.label === step);
                  return <span key={step} className="city-sequence-step flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-black shadow-sm"><span className="grid size-6 place-items-center rounded-full bg-violet-600 text-xs text-white">{stepIndex + 1}</span><span aria-hidden>{option?.icon}</span>{step}</span>;
                })}
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {displayedOptions.map((option) => {
                  const used = sequence.includes(option.label);
                  return <button key={option.label} disabled={answered || used} onClick={() => chooseSequenceStep(option.label)} className="city-answer answer-button disabled:opacity-45"><span className="text-2xl sm:text-3xl" aria-hidden>{option.icon}</span><span>{option.label}</span>{used && <span className="ml-auto text-emerald-600">✓</span>}</button>;
                })}
              </div>
              <button className="secondary-button mt-4 px-4 py-2" disabled={answered || sequence.length === 0} onClick={undoSequenceStep}>↩ Vrátit poslední krok</button>
            </div>
          )}

          {answered && (
            <div className={`city-feedback mt-5 rounded-3xl border p-4 sm:p-5 ${correct ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-amber-200 bg-amber-50 text-amber-950"}`} role="status" aria-live="polite" aria-atomic="true">
              <p className="text-lg font-black">{correct ? "Správně! Tramvaj jede dál… 🎉" : "To nevadí. Podívej se na řešení. 💡"}</p>
              {!correct && (
                <>
                  <p className="mt-1 font-medium">{challenge.explanation}</p>
                  <div className="mt-3 rounded-2xl bg-white/70 p-3 text-sm font-bold">
                    Správně: {Array.isArray(challenge.answer) ? challenge.answer.map((step, stepIndex) => `${stepIndex + 1}. ${step}`).join(" → ") : challenge.answer}
                  </div>
                  <p className="mt-2 text-sm font-bold">Za chvilku pokračujeme…</p>
                </>
              )}
            </div>
          )}

        </div>
      </section>
    </main>
  );
}

function ResultStat({ value, label }: { value: string; label: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3 sm:p-5"><strong className="block text-xl font-black sm:text-2xl">{value}</strong><span className="text-xs font-bold text-slate-500 sm:text-sm">{label}</span></div>;
}
