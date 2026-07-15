"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdventureTravel,
  ADVENTURE_TRAVEL_DURATION_MS,
  AnimatedGuide,
  SceneGuide,
  type AdventureGuide,
} from "@/components/adventure-effects";
import { selectCityChallenges } from "@/data/city-challenges";
import { mixAdventureOptions } from "@/lib/adventure";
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
  const challenges = useMemo(() => selectCityChallenges(topic, state.topicTrips?.[tripKey] ?? 0), [state.topicTrips, topic, tripKey]);
  const scene = scenes[topic] ?? {
    name: "Město objevů",
    background: "from-sky-200 via-emerald-100 to-amber-100",
    icons: ["🏙️", "🔎", "🌳", "🚲", "📚", "⭐"],
    guide: "Prozkoumej město a objev něco nového.",
  };
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [sequence, setSequence] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [traveling, setTraveling] = useState(false);
  const [answers, setAnswers] = useState<SessionOutcome["answers"]>([]);
  const [result, setResult] = useState<SessionOutcome | null>(null);
  const startedAt = useRef(0);
  const completionSent = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const challenge = challenges[index];

  useEffect(() => {
    if (!started || result || !challenge) return;
    const frame = window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [challenge, index, result, started]);

  useEffect(() => {
    if (!traveling) return;
    const timeout = window.setTimeout(() => {
      setIndex((current) => current + 1);
      setChoice("");
      setSequence([]);
      setAnswered(false);
      setCorrect(false);
      setTraveling(false);
    }, ADVENTURE_TRAVEL_DURATION_MS);
    return () => window.clearTimeout(timeout);
  }, [traveling]);

  const start = () => {
    startedAt.current = Date.now();
    setStarted(true);
  };

  if (!started) {
    return (
      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-6 sm:py-12">
        <button className="secondary-button px-3 py-2 text-sm sm:px-4 sm:text-base" onClick={onBack}>← Zpět na mapu</button>
        <section className="city-intro soft-card mt-4 grid overflow-hidden sm:mt-6 md:grid-cols-[1.15fr_0.85fr]">
          <div className="relative min-h-56 sm:min-h-80 md:min-h-[31rem]">
            <Image
              src="/guides/city-guide.png"
              alt="Panda a sova provázejí dítě Městem poznání"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 58vw"
              className="city-intro-image object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
            <AnimatedGuide guide={cityGuide} className="intro-guide-character" />
            <div className="city-guide-bubble absolute bottom-3 left-3 right-3 rounded-2xl bg-white/90 p-3 shadow-xl backdrop-blur sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm sm:rounded-3xl sm:p-4">
              <p className="font-black text-violet-800">🦉 Sova Rozárka říká:</p>
              <p className="mt-1 text-sm font-bold text-slate-700">„Nasedni! Každá správná odpověď rozsvítí kousek města.“</p>
            </div>
          </div>
          <div className="flex flex-col justify-center p-5 sm:p-10">
            <p className="eyebrow">Dobrodružství pro 3. třídu</p>
            <h1 className="text-2xl font-black leading-tight sm:text-4xl">Tramvaj do {scene.name}</h1>
            <p className="mt-3 font-bold text-slate-600 sm:mt-4 sm:text-lg">{scene.guide}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center sm:mt-6 sm:gap-3">
              <IntroStat icon="🚋" value="5" label="zastávek" />
              <IntroStat icon="🎯" value="5" label="výzev" />
              <IntroStat icon="⭐" value="+" label="odměny" />
            </div>
            <button className="primary-button city-start mt-5 w-full sm:mt-8 sm:text-lg" onClick={start}>
              Nastoupit do tramvaje 🚋
            </button>
          </div>
        </section>
      </main>
    );
  }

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
        <section className="city-result soft-card overflow-hidden text-center">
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
              <h1 className="text-3xl font-black sm:text-4xl">{percent === 100 ? "Městský mistr poznání!" : percent >= 60 ? "Skvělá objevitelská jízda!" : "Nové objevy jsou tvoje!"}</h1>
              <p className="mt-2 font-bold text-slate-700">Dokončeno všech 5 výzev na téma {topic}.</p>
            </div>
          </div>
          <div className="p-6 sm:p-9">
            <div className="grid grid-cols-3 gap-3">
              <ResultStat value={`${correctCount}/5`} label="správně" />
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
            <button className="primary-button mt-7 w-full" onClick={onBack}>Zpět na mapu a posunout tramvaj →</button>
          </div>
        </section>
      </main>
    );
  }

  const tramLeft = 6 + index * 22;
  const sceneImage = citySceneImages[(index + stopIndex) % citySceneImages.length];
  const displayedOptions = mixAdventureOptions(challenge.options, challenge.id);
  const visualIcons = [...challenge.options.map((option) => option.icon), scene.icons[(index + 4) % scene.icons.length], scene.icons[(index + 5) % scene.icons.length]];
  const selectionComplete = challenge.kind === "sequence"
    ? sequence.length === challenge.options.length
    : choice.length > 0;

  const verify = () => {
    if (!selectionComplete || answered) return;
    const isCorrect = challenge.kind === "sequence"
      ? challenge.answer.length === sequence.length
        && challenge.answer.every((step, stepIndex) => step === sequence[stepIndex])
      : choice === challenge.answer;
    setCorrect(isCorrect);
    setAnswered(true);
    setAnswers((current) => [
      ...current,
      { questionId: challenge.id, subject: "prvouka", topic: challenge.topic, correct: isCorrect },
    ]);
  };

  const next = () => {
    if (!answered) return;
    if (index < challenges.length - 1) {
      setTraveling(true);
      return;
    }

    const correctCount = answers.filter((answer) => answer.correct).length;
    const rewards = calculateRewards(correctCount, answers.length);
    const outcome: SessionOutcome = {
      answers,
      ...rewards,
      minutes: Math.max(1, Math.round((Date.now() - startedAt.current) / 60000)),
    };
    if (!completionSent.current) {
      completionSent.current = true;
      onComplete(outcome);
    }
    setResult(outcome);
  };

  return (
    <>
      {traveling && (
        <AdventureTravel
          image={sceneImage}
          avatar={state.profile.avatar}
          vehicle="🚋"
          guide={cityGuide}
          message="Tramvaj jede k dalšímu objevu"
          nextStep={index + 2}
        />
      )}
      <main className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-10" inert={traveling ? true : undefined} aria-hidden={traveling || undefined}>
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
        <button className="secondary-button px-3 py-2 text-sm sm:px-4 sm:text-base" onClick={onBack}>← Mapa</button>
        <div className="max-w-[65%] rounded-full bg-white px-3 py-2 text-center text-xs font-black text-violet-700 shadow-sm sm:px-4 sm:text-sm">{scene.name} · {index + 1}/5</div>
      </div>

      <section className="city-route soft-card relative mb-3 overflow-hidden px-3 pb-3 pt-11 sm:mb-5 sm:px-4 sm:pb-4 sm:pt-12" aria-label={`Trasa tramvaje, zastávka ${index + 1} z 5`}>
        <div className="absolute left-[6%] right-[6%] top-[3.75rem] h-2 rounded-full bg-slate-200 sm:top-16" />
        <div className="absolute left-[6%] top-[3.75rem] h-2 rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-700 sm:top-16" style={{ width: `${index * 22}%` }} />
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

        <div className="p-5 sm:p-9">
          <p className="eyebrow">{challenge.title}</p>
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-black leading-snug outline-none sm:text-3xl">{challenge.prompt}</h1>

          {challenge.kind === "choice" ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7" role="group" aria-label="Možnosti odpovědi">
              {displayedOptions.map((option) => {
                const selected = choice === option.label;
                const isAnswer = answered && option.label === challenge.answer;
                const wrongChoice = answered && selected && !isAnswer;
                return (
                  <button
                    key={option.label}
                    className={`city-answer answer-button ${selected ? "chosen" : ""} ${isAnswer ? "correct" : ""} ${wrongChoice ? "wrong" : ""}`}
                    disabled={answered}
                    onClick={() => setChoice(option.label)}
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
              <div className="mt-4 grid grid-cols-2 gap-3">
                {displayedOptions.map((option) => {
                  const used = sequence.includes(option.label);
                  return <button key={option.label} disabled={answered || used} onClick={() => setSequence((current) => [...current, option.label])} className="city-answer answer-button disabled:opacity-45"><span className="text-2xl sm:text-3xl" aria-hidden>{option.icon}</span><span>{option.label}</span>{used && <span className="ml-auto text-emerald-600">✓</span>}</button>;
                })}
              </div>
              <button className="secondary-button mt-4 px-4 py-2" disabled={answered || sequence.length === 0} onClick={() => setSequence((current) => current.slice(0, -1))}>↩ Vrátit poslední krok</button>
            </div>
          )}

          {answered && (
            <div className={`city-feedback mt-6 rounded-3xl border p-5 ${correct ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-amber-200 bg-amber-50 text-amber-950"}`} role="status">
              <p className="text-lg font-black">{correct ? "Výborně! Město se rozzářilo! 🎉" : "Dobrá výprava! Teď už to budeš vědět. 💡"}</p>
              <p className="mt-1 font-medium">{challenge.explanation}</p>
              {!correct && (
                <div className="mt-3 rounded-2xl bg-white/70 p-3 text-sm font-bold">
                  Správně: {Array.isArray(challenge.answer) ? challenge.answer.map((step, stepIndex) => `${stepIndex + 1}. ${step}`).join(" → ") : challenge.answer}
                </div>
              )}
            </div>
          )}

          <button className="primary-button mt-7 w-full" disabled={!selectionComplete} onClick={answered ? next : verify}>
            {answered ? (index === challenges.length - 1 ? "Dojet do cíle 🏁" : "Jet na další zastávku 🚋") : "Zkontrolovat řešení"}
          </button>
        </div>
      </section>
      </main>
    </>
  );
}

function IntroStat({ icon, value, label }: { icon: string; value: string; label: string }) {
  return <div className="rounded-2xl bg-slate-50 p-2.5 sm:p-3"><span className="text-xl sm:text-2xl" aria-hidden>{icon}</span><strong className="mt-1 block text-lg font-black sm:text-xl">{value}</strong><span className="text-[0.65rem] font-bold text-slate-500 sm:text-xs">{label}</span></div>;
}

function ResultStat({ value, label }: { value: string; label: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3 sm:p-5"><strong className="block text-xl font-black sm:text-2xl">{value}</strong><span className="text-xs font-bold text-slate-500 sm:text-sm">{label}</span></div>;
}
