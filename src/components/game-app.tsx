"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import CityAdventure from "@/components/city-adventure";
import WorldAdventure from "@/components/world-adventure";
import { badges as badgeCatalog } from "@/data/badges";
import { questions } from "@/data/questions";
import { rewards } from "@/data/rewards";
import { advanceMapProgress, createInitialState, getLocalDate, subjectLabel, updateStreak } from "@/lib/game";
import { clearGameState, loadGameState, saveGameState } from "@/lib/storage";
import type { ChildProfile, GameState, Question, SessionOutcome, Subject } from "@/types/game";

type PracticeSubject = Exclude<Subject, "logika">;

type Screen =
  | { name: "home" }
  | { name: "map"; subject: Subject; animateFrom?: number }
  | { name: "practice"; subject: Subject; topic: string; stopIndex: number; progressAtStart: number }
  | { name: "rewards" }
  | { name: "parent" };

const subjectCards = [
  { id: "cestina" as const, title: "Kouzelný les", label: "Čeština", icon: "🌿", image: "/maps/magical-forest.png", guide: "/guides/forest-guide.png", guideText: "Liška a moudrá sova tě provedou kouzelnými slovy." },
  { id: "matematika" as const, title: "Ostrov čísel", label: "Matematika", icon: "🏝️", image: "/maps/number-island.png", guide: "/guides/island-guide.png", guideText: "Králíček s liškou hledají poklad ukrytý mezi čísly." },
  { id: "prvouka" as const, title: "Město poznání", label: "Prvouka", icon: "🏘️", image: "/maps/knowledge-city.png", guide: "/guides/city-guide.png", guideText: "Panda a sova ti ukážou přírodu, město i lidské tělo." },
  { id: "logika" as const, title: "Dílna hlavolamů", label: "Logika", icon: "🧩", image: "/maps/puzzle-workshop.png", guide: "/guides/workshop-guide.png", guideText: "Sova s králíčkem roztočí ozubená kola tvé fantazie." },
];

const subjectTopicStops: Record<PracticeSubject, string[]> = {
  cestina: ["i/y", "slabiky", "věta", "abeceda", "písmena", "souhlásky", "slova"],
  matematika: ["sčítání", "odčítání", "porovnávání", "řady", "násobení", "dělení", "peníze"],
  prvouka: ["zvířata", "rostliny", "roční období", "tělo", "kalendář", "počasí", "bezpečnost"],
};

const logicStops: { label: string; icon: string }[] = [
  { label: "bludiště", icon: "🌀" },
  { label: "pexeso", icon: "🧠" },
  { label: "číselná řada", icon: "🔢" },
  { label: "odlišný obrázek", icon: "🔍" },
  { label: "přiřazování dvojic", icon: "🔗" },
  { label: "pořadí obrázků", icon: "🎨" },
  { label: "tajemný vynález", icon: "💡" },
];

const mapStopPositions: Record<Subject, { left: string; top: string }[]> = {
  cestina: [
    { left: "20%", top: "83%" }, { left: "33%", top: "58%" }, { left: "33%", top: "39%" },
    { left: "46%", top: "27%" }, { left: "61%", top: "47%" }, { left: "77%", top: "53%" }, { left: "82%", top: "29%" },
  ],
  matematika: [
    { left: "22%", top: "79%" }, { left: "27%", top: "56%" }, { left: "50%", top: "55%" },
    { left: "63%", top: "53%" }, { left: "66%", top: "36%" }, { left: "81%", top: "24%" }, { left: "34%", top: "18%" },
  ],
  prvouka: [
    { left: "10%", top: "91%" }, { left: "27%", top: "70%" }, { left: "49%", top: "83%" },
    { left: "63%", top: "59%" }, { left: "81%", top: "66%" }, { left: "72%", top: "26%" }, { left: "82%", top: "18%" },
  ],
  logika: [
    { left: "31%", top: "62%" }, { left: "28%", top: "35%" }, { left: "46%", top: "27%" },
    { left: "48%", top: "47%" }, { left: "67%", top: "40%" }, { left: "75%", top: "63%" }, { left: "88%", top: "14%" },
  ],
};

const topicIcons: Record<string, string> = {
  "i/y": "✍️", slabiky: "👏", věta: "💬", abeceda: "🔤", písmena: "🅰️", souhlásky: "🗣️", slova: "📖",
  sčítání: "➕", odčítání: "➖", porovnávání: "⚖️", řady: "🔢", násobení: "✖️", dělení: "➗", peníze: "🪙",
  zvířata: "🦊", rostliny: "🌱", "roční období": "🍂", tělo: "🫀", kalendář: "📅", počasí: "🌦️", bezpečnost: "🦺",
};

function topicIcon(topic: string) {
  return topicIcons[topic] ?? "⭐";
}

export default function GameApp() {
  const [state, setState] = useState<GameState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "home" });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const stored = loadGameState();
      if (stored && stored.dailyMission.date !== getLocalDate()) {
        stored.dailyMission = { date: getLocalDate(), target: 5, progress: 0, claimed: false };
      }
      setState(stored);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (hydrated && state) saveGameState(state);
  }, [hydrated, state]);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  if (!hydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8faf5]">
        <div className="text-center"><div className="mb-3 text-5xl motion-safe:animate-bounce">🦊</div><p className="font-bold text-slate-600">Chystáme dobrodružství…</p></div>
      </main>
    );
  }

  if (!state) {
    return <Setup onComplete={(profile) => setState(createInitialState(profile))} />;
  }

  const finishSession = (outcome: SessionOutcome, stopIndex: number) => {
    setState((current) => {
      if (!current) return current;
      const today = getLocalDate();
      const correct = outcome.answers.filter((answer) => answer.correct).length;
      const bySubject = { ...current.bySubject };
      const mistakes = { ...current.mistakes };

      for (const answer of outcome.answers) {
        bySubject[answer.subject] = {
          attempted: bySubject[answer.subject].attempted + 1,
          correct: bySubject[answer.subject].correct + (answer.correct ? 1 : 0),
        };
        mistakes[answer.questionId] = answer.correct
          ? Math.max(0, (mistakes[answer.questionId] ?? 0) - 1)
          : (mistakes[answer.questionId] ?? 0) + 1;
      }

      const oldActivity = current.activity.filter((day) => day.date !== today);
      const previousToday = current.activity.find((day) => day.date === today);
      const activity = [
        ...oldActivity,
        {
          date: today,
          questions: (previousToday?.questions ?? 0) + outcome.answers.length,
          correct: (previousToday?.correct ?? 0) + correct,
          minutes: (previousToday?.minutes ?? 0) + outcome.minutes,
        },
      ].slice(-30);

      const missionStart = current.dailyMission.date === today
        ? current.dailyMission
        : { date: today, target: 5, progress: 0, claimed: false };
      const missionProgress = Math.min(missionStart.target, missionStart.progress + outcome.answers.length);
      const missionCompletedNow = missionProgress >= missionStart.target && !missionStart.claimed;
      const nextStreak = updateStreak(current.lastActiveDate, today, current.streak);
      const nextTotalQuestions = current.totalQuestions + outcome.answers.length;
      const earnedBadges = new Set(current.badges ?? []);
      earnedBadges.add("first-adventure");
      if (correct === outcome.answers.length && outcome.answers.length > 0) earnedBadges.add("perfect-session");
      if (nextTotalQuestions >= 50) earnedBadges.add("fifty-questions");
      if (nextStreak >= 3) earnedBadges.add("three-day-streak");
      const subject = outcome.answers[0]?.subject;
      const topic = outcome.answers[0]?.topic;
      const tripKey = subject && topic ? `${subject}:${topic}` : null;
      const topicTrips = current.topicTrips ?? {};

      return {
        ...current,
        stars: current.stars + outcome.stars,
        coins: current.coins + outcome.coins + (missionCompletedNow ? 10 : 0),
        streak: nextStreak,
        lastActiveDate: today,
        lastSubject: outcome.answers[0]?.subject ?? current.lastSubject,
        badges: [...earnedBadges],
        sessions: current.sessions + 1,
        totalQuestions: nextTotalQuestions,
        totalCorrect: current.totalCorrect + correct,
        totalMinutes: current.totalMinutes + outcome.minutes,
        bySubject,
        mistakes,
        activity,
        dailyMission: { ...missionStart, progress: missionProgress, claimed: missionStart.claimed || missionCompletedNow },
        mapProgress: subject ? advanceMapProgress(current.mapProgress, subject, stopIndex) : current.mapProgress,
        topicTrips: tripKey ? { ...topicTrips, [tripKey]: (topicTrips[tripKey] ?? 0) + 1 } : topicTrips,
      };
    });
  };

  const openSubject = (subject: Subject) => {
    setScreen({ name: "map", subject });
  };

  return (
    <div className="min-h-screen bg-[#f8faf5] text-slate-800">
      <Header state={state} onHome={() => setScreen({ name: "home" })} onParent={() => setScreen({ name: "parent" })} />
      {screen.name === "home" && <Dashboard state={state} onSubject={openSubject} onRewards={() => setScreen({ name: "rewards" })} />}
      {screen.name === "map" && (
        <AdventureMap
          state={state}
          subject={screen.subject}
          animateFrom={screen.animateFrom}
          onBack={() => setScreen({ name: "home" })}
          onTopic={(topic, stopIndex) => {
            setScreen({ name: "practice", subject: screen.subject, topic, stopIndex, progressAtStart: state.mapProgress[screen.subject] });
          }}
          onLogic={(topic, stopIndex) => setScreen({ name: "practice", subject: "logika", topic, stopIndex, progressAtStart: state.mapProgress.logika })}
        />
      )}
      {screen.name === "practice" && screen.subject === "prvouka" && (
        <CityAdventure
          key={`city-${screen.topic}`}
          state={state}
          topic={screen.topic}
          stopIndex={screen.stopIndex}
          progressAtStart={screen.progressAtStart}
          onBack={() => setScreen({ name: "map", subject: "prvouka", animateFrom: screen.progressAtStart })}
          onComplete={(outcome) => finishSession(outcome, screen.stopIndex)}
        />
      )}
      {screen.name === "practice" && screen.subject !== "prvouka" && (
        <WorldAdventure
          key={`${screen.subject}-${screen.topic}`}
          world={screen.subject === "cestina" ? "forest" : screen.subject === "matematika" ? "island" : "workshop"}
          state={state}
          topic={screen.topic}
          stopIndex={screen.stopIndex}
          progressAtStart={screen.progressAtStart}
          onBack={() => setScreen({ name: "map", subject: screen.subject, animateFrom: screen.progressAtStart })}
          onComplete={(outcome) => finishSession(outcome, screen.stopIndex)}
        />
      )}
      {screen.name === "rewards" && (
        <RewardsShop
          state={state}
          onBack={() => setScreen({ name: "home" })}
          onBuy={(rewardId) => {
            const reward = rewards.find((item) => item.id === rewardId);
            if (!reward) return;
            setState((current) => {
              if (!current) return current;
              if (current.unlockedRewards.includes(rewardId)) return { ...current, equippedReward: rewardId };
              if (current.coins < reward.cost) return current;
              const unlockedRewards = [...current.unlockedRewards, rewardId];
              const earnedBadges = new Set(current.badges ?? []);
              if (unlockedRewards.length >= 3) earnedBadges.add("collector");
              return {
                ...current,
                coins: current.coins - reward.cost,
                unlockedRewards,
                equippedReward: rewardId,
                badges: [...earnedBadges],
              };
            });
          }}
        />
      )}
      {screen.name === "parent" && (
        <ParentArea
          state={state}
          onBack={() => setScreen({ name: "home" })}
          onChange={setState}
          onReset={() => {
            clearGameState();
            setState(null);
            setScreen({ name: "home" });
          }}
        />
      )}
      {screen.name === "home" && (
        <nav className="mobile-nav fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md justify-around rounded-t-3xl border border-slate-200 bg-white/95 px-3 pt-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:bottom-5 sm:rounded-3xl sm:px-4 sm:py-3" aria-label="Hlavní navigace">
          <button className="nav-button text-emerald-700" onClick={() => setScreen({ name: "home" })}><span>🏡</span>Domů</button>
          <button className="nav-button" onClick={() => setScreen({ name: "rewards" })}><span>🎁</span>Odměny</button>
          <button className="nav-button" onClick={() => setScreen({ name: "map", subject: "logika" })}><span>🧩</span>Hlavolamy</button>
        </nav>
      )}
    </div>
  );
}

function Header({ state, onHome, onParent }: { state: GameState; onHome: () => void; onParent: () => void }) {
  return (
    <header className="app-header sticky top-0 z-20 border-b border-slate-200/80 bg-[#f8faf5]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-3">
        <button onClick={onHome} className="flex min-w-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600" aria-label="Přejít domů">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl text-lg shadow-sm sm:size-10 sm:rounded-2xl sm:text-xl" style={{ backgroundColor: state.profile.color }}>🦉</span>
          <span className="min-w-0 text-left leading-tight"><strong className="block whitespace-nowrap text-base text-slate-900 sm:text-lg">Škola hrou</strong><span className="hidden text-xs font-semibold text-emerald-700 sm:block">Každý den nový objev</span></span>
        </button>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="stat-pill" aria-label={`${state.stars} hvězdiček`}>⭐ <strong>{state.stars}</strong></div>
          <div className="stat-pill" aria-label={`${state.coins} mincí`}>🪙 <strong>{state.coins}</strong></div>
          <button onClick={onParent} className="grid size-9 place-items-center rounded-full bg-white text-base shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 sm:size-10 sm:text-lg" aria-label="Rodičovská zóna">⚙️</button>
        </div>
      </div>
    </header>
  );
}

function Setup({ onComplete }: { onComplete: (profile: ChildProfile) => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(2);
  const [color, setColor] = useState("#14b8a6");
  const [avatar, setAvatar] = useState("🦊");
  const [dailyGoal, setDailyGoal] = useState(10);
  const [pin, setPin] = useState("1234");

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#d1fae5,transparent_35%),radial-gradient(circle_at_bottom_right,#dbeafe,transparent_40%),#f8faf5] px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="relative mb-8 min-h-64 overflow-hidden rounded-[2rem] text-white shadow-2xl shadow-emerald-200">
          <Image src="/illustrations/adventure-friends.png" alt="Liška, sova, králík a panda se vydávají do školy" fill priority sizes="(max-width: 768px) 100vw, 672px" className="object-cover object-[68%_center]" />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-950/55 to-transparent" />
          <div className="relative z-10 flex min-h-64 max-w-sm flex-col justify-end p-6 sm:p-8">
            <p className="mb-2 font-bold text-emerald-200">Vítej ve Škole hrou</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Připravme tvoji výpravu</h1>
          </div>
        </div>
        <section className="soft-card p-6 sm:p-9" aria-labelledby="setup-title">
          <div className="mb-8 flex gap-2" aria-label={`Krok ${step + 1} ze 2`}>
            {[0, 1].map((item) => <div key={item} className={`h-2 flex-1 rounded-full ${item <= step ? "bg-emerald-500" : "bg-slate-200"}`} />)}
          </div>
          {step === 0 ? (
            <div>
              <h2 id="setup-title" className="mb-6 text-2xl font-black">Kdo se dnes vydá za poznáním?</h2>
              <label className="field-label">Jméno dítěte<input className="text-field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Třeba Sofinka" autoFocus /></label>
              <label className="field-label">Školní třída<select className="text-field" value={grade} onChange={(event) => setGrade(Number(event.target.value))}>{[1, 2, 3, 4, 5].map((item) => <option key={item} value={item}>{item}. třída</option>)}</select></label>
              <fieldset><legend className="field-label">Vyber si parťáka</legend><div className="grid grid-cols-4 gap-3">{["🦊", "🐰", "🐼", "🦁"].map((item) => <button key={item} onClick={() => setAvatar(item)} className={`avatar-choice ${avatar === item ? "selected" : ""}`} aria-pressed={avatar === item}>{item}</button>)}</div></fieldset>
              <fieldset className="mt-6"><legend className="field-label">Oblíbená barva</legend><div className="flex flex-wrap gap-3">{["#14b8a6", "#3b82f6", "#8b5cf6", "#f97316", "#ec4899"].map((item) => <button key={item} onClick={() => setColor(item)} className={`size-10 rounded-full ring-offset-4 ${color === item ? "ring-2 ring-slate-800" : ""}`} style={{ background: item }} aria-label={`Vybrat barvu ${item}`} aria-pressed={color === item} />)}</div></fieldset>
              <button className="primary-button mt-8 w-full" disabled={!name.trim()} onClick={() => setStep(1)}>Pokračovat <span aria-hidden>→</span></button>
            </div>
          ) : (
            <div>
              <h2 id="setup-title" className="mb-2 text-2xl font-black">Ještě nastavení pro rodiče</h2>
              <p className="mb-7 text-slate-600">Dítě uvidí jen krátké a bezpečné procvičování bez reklam.</p>
              <label className="field-label">Denní cíl<select className="text-field" value={dailyGoal} onChange={(event) => setDailyGoal(Number(event.target.value))}><option value={5}>5 minut</option><option value={10}>10 minut</option><option value={15}>15 minut</option></select></label>
              <label className="field-label">Rodičovský PIN<input className="text-field" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" aria-describedby="pin-help" /></label>
              <p id="pin-help" className="-mt-3 mb-6 text-sm text-slate-500">Čtyři číslice. Výchozí PIN je 1234.</p>
              <div className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-900"><span className="mr-2">🔒</span>Výsledky se ukládají pouze do tohoto zařízení.</div>
              <div className="mt-8 grid grid-cols-2 gap-3"><button className="secondary-button" onClick={() => setStep(0)}>Zpět</button><button className="primary-button" disabled={pin.length !== 4} onClick={() => onComplete({ name: name.trim(), grade, color, avatar, dailyGoal, pin })}>Začít hrát</button></div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Dashboard({ state, onSubject, onRewards }: { state: GameState; onSubject: (subject: Subject) => void; onRewards: () => void }) {
  const week = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = getLocalDate(date);
      return { key, label: new Intl.DateTimeFormat("cs", { weekday: "short" }).format(date).slice(0, 2), active: state.activity.some((day) => day.date === key) };
    });
  }, [state.activity]);
  const missionPercent = Math.round((state.dailyMission.progress / state.dailyMission.target) * 100);
  const equipped = rewards.find((reward) => reward.id === state.equippedReward);
  const continueSubject = state.lastSubject ?? "matematika";
  const recentBadges = (state.badges ?? []).slice(-3).reverse().map((id) => badgeCatalog.find((badge) => badge.id === id)).filter(Boolean) as typeof badgeCatalog;

  return (
    <main className="mx-auto max-w-6xl px-3 pb-32 pt-4 sm:px-6 sm:pt-10">
      <section className="relative min-h-[18rem] overflow-hidden rounded-[1.5rem] text-white shadow-xl shadow-emerald-100 sm:min-h-[23rem] sm:rounded-[2rem]">
        <Image src="/illustrations/adventure-friends.png" alt="Zvířecí kamarádi před kouzelnou školou" fill priority sizes="(max-width: 1152px) 100vw, 1152px" className="object-cover object-[67%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-950/70 to-emerald-950/5" />
        <div className="relative z-10 flex min-h-[18rem] max-w-xl flex-col justify-center p-5 sm:min-h-[23rem] sm:p-9">
          <p className="mb-1 font-bold text-emerald-100">Ahoj, {state.profile.name}! 👋</p>
          <h1 className="text-[1.75rem] font-black leading-tight tracking-tight sm:text-5xl">Co dnes společně objevíme?</h1>
          <p className="mt-2 max-w-xl text-sm text-emerald-50 sm:mt-3 sm:text-base">Stačí pár minut. Každá odpověď posune tvoji výpravu o kousek dál.</p>
          <button className="mt-5 w-full rounded-2xl bg-white px-5 py-3 font-black text-emerald-700 shadow-lg transition hover:-translate-y-0.5 sm:mt-6 sm:w-fit sm:px-6" onClick={() => onSubject(continueSubject)}>Pokračovat: {subjectLabel(continueSubject)} <span aria-hidden>→</span></button>
        </div>
        {equipped && <div className="absolute right-4 top-4 z-10 grid size-14 place-items-center rounded-2xl bg-white/90 text-3xl shadow-lg" aria-label={`Nasazená odměna: ${equipped.name}`}>{equipped.icon}</div>}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="soft-card grid grid-cols-[6.5rem_1fr] overflow-hidden sm:grid-cols-[1fr_12rem]">
          <div className="p-4 sm:p-7">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-5"><div><p className="eyebrow">Dnešní mise</p><h2 className="text-lg font-black sm:text-xl">Vyřeš 5 úloh</h2></div><span className="rounded-xl bg-amber-100 px-2.5 py-1.5 text-xs font-black text-amber-800 sm:px-3 sm:py-2 sm:text-sm">+10 🪙</span></div>
            <div className="h-4 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={state.dailyMission.progress} aria-valuemin={0} aria-valuemax={state.dailyMission.target} aria-label="Průběh denní mise"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all" style={{ width: `${missionPercent}%` }} /></div>
            <div className="mt-3 flex justify-between text-sm font-bold text-slate-500"><span>{state.dailyMission.claimed ? "Mise splněna! 🎉" : "Jen tak dál!"}</span><span>{state.dailyMission.progress}/{state.dailyMission.target}</span></div>
          </div>
          <div className="relative order-first min-h-40 overflow-hidden sm:order-last sm:min-h-full"><Image src="/illustrations/daily-treasure.png" alt="Sova a liška objevily truhlu s odměnou" fill sizes="(max-width: 640px) 104px, 192px" className="object-cover object-[68%_center]" /></div>
        </section>
        <section className="soft-card flex items-center gap-5 p-5 sm:p-7"><div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-orange-100 text-3xl">🔥</div><div><p className="eyebrow">Série</p><p className="text-3xl font-black">{state.streak} {state.streak === 1 ? "den" : state.streak < 5 ? "dny" : "dní"}</p><p className="text-sm text-slate-500">Pravidelnost je tvoje superschopnost.</p></div></section>
      </div>

      <section className="mt-8 sm:mt-10">
        <div className="mb-5"><p className="eyebrow">Herní mapa</p><h2 className="text-2xl font-black sm:text-3xl">Vyber si dobrodružství</h2></div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {subjectCards.map((card) => {
            const enabled = state.enabledSubjects.includes(card.id);
            const stats = state.bySubject[card.id];
            const rate = stats.attempted ? Math.round((stats.correct / stats.attempted) * 100) : 0;
            const maxStops = 7;
            const progress = Math.min(state.mapProgress[card.id], maxStops);
            return (
              <button
                key={card.id}
                disabled={!enabled}
                onClick={() => onSubject(card.id)}
                className="subject-card text-left text-white disabled:cursor-not-allowed disabled:opacity-45"
                style={{ backgroundImage: `linear-gradient(180deg, rgb(15 23 42 / 0.08), rgb(15 23 42 / 0.88)), url(${card.image})` }}
              >
                <span className="subject-icon" aria-hidden>{card.icon}</span><span className="mt-4 block text-[0.65rem] font-black uppercase tracking-[0.12em] text-white/85 sm:mt-7 sm:text-xs sm:tracking-[0.16em]">{card.label}</span><strong className="mt-1 block text-lg leading-tight text-white drop-shadow sm:text-xl">{card.title}</strong><span className="mt-3 flex items-center justify-between gap-1 text-xs font-bold text-white sm:mt-4 sm:text-sm"><span><span className="sm:hidden">{progress}/{maxStops} · {stats.attempted ? `${rate} %` : "start"}</span><span className="hidden sm:inline">{progress}/{maxStops} zastávek · {stats.attempted ? `${rate} %` : "start"}</span></span><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/85 text-slate-900 sm:size-8">→</span></span><span className="mt-2 block h-2 overflow-hidden rounded-full bg-white/25 sm:mt-3"><span className="block h-full rounded-full bg-amber-300 transition-all" style={{ width: `${(progress / maxStops) * 100}%` }} /></span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="soft-card p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">Posledních 7 dní</p><h2 className="text-xl font-black">Tvoje pravidelnost</h2></div><span className="text-2xl" aria-hidden>🌱</span></div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">{week.map((day) => <div key={day.key} className="text-center"><div className={`mx-auto grid size-8 place-items-center rounded-full text-base sm:size-10 sm:text-lg ${day.active ? "bg-emerald-500 text-white shadow-md shadow-emerald-200" : "bg-slate-100 text-slate-300"}`}>{day.active ? "✓" : "·"}</div><span className="mt-2 block text-[0.65rem] font-bold uppercase text-slate-500 sm:text-xs">{day.label}</span></div>)}</div>
        </section>
        <button onClick={onRewards} className="group soft-card flex items-center gap-4 overflow-hidden p-4 text-left transition hover:-translate-y-1 hover:shadow-xl"><div className="relative min-h-28 w-28 shrink-0 overflow-hidden rounded-2xl"><Image src="/illustrations/reward-shop.png" alt="Kouzelný obchod s odměnami" fill sizes="112px" className="object-cover object-[72%_center] transition group-hover:scale-110" /></div><div><p className="eyebrow">Obchod s odměnami</p><h2 className="text-xl font-black">Máš {state.coins} mincí</h2><p className="mt-1 text-sm text-slate-500">Odemkni parťákovi nový doplněk.</p></div></button>
      </div>
      <section className="mt-8 soft-card p-5 sm:p-7">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Poslední úspěchy</p><h2 className="text-xl font-black">Tvoje odznaky</h2></div><span className="text-3xl" aria-hidden>🏅</span></div>
        {recentBadges.length ? <div className="mt-5 grid gap-3 sm:grid-cols-3">{recentBadges.map((badge) => <div key={badge.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-100 text-2xl">{badge.icon}</span><span><strong className="block">{badge.name}</strong><span className="text-xs font-semibold text-slate-500">{badge.description}</span></span></div>)}</div> : <p className="mt-4 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-800">První odznak získáš po dokončení aktivity.</p>}
      </section>
    </main>
  );
}

function AdventureMap({ state, subject, animateFrom, onBack, onTopic, onLogic }: { state: GameState; subject: Subject; animateFrom?: number; onBack: () => void; onTopic: (topic: string, stopIndex: number) => void; onLogic: (topic: string, stopIndex: number) => void }) {
  const card = subjectCards.find((item) => item.id === subject)!;
  const topicStops = subject === "logika" ? [] : subjectTopicStops[subject].map((topic) => ({ id: topic, label: topic, icon: topicIcon(topic) }));
  const stops = subject === "logika" ? logicStops : topicStops;
  const maxStops = 7;
  const progress = Math.min(state.mapProgress[subject], maxStops);
  const currentIndex = Math.min(progress, maxStops - 1);
  const [playerIndex, setPlayerIndex] = useState(() => animateFrom !== undefined && progress > animateFrom ? Math.min(animateFrom, maxStops - 1) : currentIndex);
  const [showUnlock, setShowUnlock] = useState(false);
  const mapViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animateFrom === undefined || progress <= animateFrom) return;

    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setPlayerIndex(currentIndex));
    });
    const reveal = window.setTimeout(() => setShowUnlock(true), 900);
    const hide = window.setTimeout(() => setShowUnlock(false), 3600);
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(reveal);
      window.clearTimeout(hide);
    };
  }, [animateFrom, currentIndex, maxStops, progress]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const viewport = mapViewportRef.current;
      if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
      const stopLeft = Number.parseFloat(mapStopPositions[subject][playerIndex].left) / 100;
      const target = Math.max(0, viewport.scrollWidth * stopLeft - viewport.clientWidth / 2);
      viewport.scrollTo({ left: target, behavior: animateFrom === undefined ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [animateFrom, playerIndex, subject]);

  const playerPosition = mapStopPositions[subject][playerIndex];

  return (
    <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-9">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5 sm:gap-4">
        <button className="secondary-button shrink-0 px-3 py-2 text-sm sm:px-4 sm:text-base" onClick={onBack}>← Zpět</button>
        <div className="min-w-0 text-right"><p className="eyebrow">{card.label}</p><h1 className="text-xl font-black leading-tight sm:text-4xl">{card.title}</h1></div>
      </div>
      <section className="relative overflow-hidden rounded-[1.5rem] bg-slate-900 shadow-2xl sm:rounded-[2rem]" aria-label={`Mapa ${card.title}`}>
        <div className="pointer-events-none absolute left-3 top-3 z-30 rounded-full bg-white/90 px-3 py-2 text-xs font-black text-slate-800 shadow-lg backdrop-blur sm:left-5 sm:top-5 sm:text-sm">⭐ {progress}/{maxStops} hotovo</div>
        <div ref={mapViewportRef} className="adventure-map-scroll overflow-x-auto overscroll-x-contain" tabIndex={0}>
          <div className="relative aspect-[16/9] w-full min-w-[42rem] overflow-hidden sm:min-h-[19rem] sm:min-w-full">
            <Image src={card.image} alt={`Ilustrovaná mapa ${card.title}`} fill priority sizes="(max-width: 640px) 672px, (max-width: 1280px) 100vw, 1280px" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-white/5" />
            {stops.map((stop, index) => {
              const completed = index < progress && index < maxStops;
              const current = index === progress && index < maxStops;
              const available = index <= progress;
              const position = mapStopPositions[subject][index];
              const nearBottom = Number.parseFloat(position.top) > 78;
              return (
                <button
                   key={stop.label}
                   disabled={!available}
                   onClick={() => subject === "logika" ? onLogic(stop.label, index) : onTopic(stop.label, index)}
                   className={`group absolute z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 text-2xl shadow-[0_6px_18px_rgba(15,23,42,0.55)] transition hover:scale-110 sm:size-16 sm:text-3xl ${completed ? "map-stop-completed border-white bg-emerald-500" : current ? "map-stop-current border-white bg-amber-300" : "border-white/70 bg-slate-700/90 text-slate-200"} disabled:cursor-not-allowed`}
                   style={position}
                   aria-label={available ? `Otevřít: ${stop.label}` : `${stop.label} – zamčeno`}
                 >
                   <span aria-hidden>{stop.icon}</span>
                   <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-slate-900 text-[0.65rem] font-black text-white sm:size-6 sm:text-xs">{index + 1}</span>
                   <span className={`absolute -right-1 -top-1 grid size-5 place-items-center rounded-full text-[0.65rem] font-black shadow sm:size-6 sm:text-xs ${completed ? "bg-white text-emerald-700" : current ? "bg-rose-500 text-white" : "bg-slate-900 text-white"}`} aria-hidden>{completed ? "✓" : current ? "▶" : "🔒"}</span>
                   <span className={`absolute left-1/2 max-w-28 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-950/85 px-2 py-1 text-[0.68rem] font-black text-white shadow-lg sm:text-xs ${nearBottom ? "bottom-full mb-1" : "top-full mt-1"}`}>{stop.label}</span>
                 </button>
               );
             })}
            <div className={`map-player absolute ${Number.parseFloat(playerPosition.top) < 20 ? "map-player-below" : ""}`} style={playerPosition} aria-label={`Tady je ${state.profile.name}`}>
              <span className="map-player-avatar">{state.profile.avatar}</span>
              <span className="map-player-label">Tady jsi!</span>
            </div>
            {showUnlock && <div className="pointer-events-none absolute inset-x-3 top-16 z-40 flex justify-center" role="status"><div className="unlock-toast"><span className="text-2xl" aria-hidden>🎉</span><span><strong className="block">{progress === maxStops ? "Celá mapa je dokončena!" : "Nová zastávka odemčena!"}</strong><span className="text-xs font-bold text-amber-900">{progress === maxStops ? "Zvládl/a jsi celé dobrodružství." : "Postavička se posunula dál."}</span></span><span className="text-2xl" aria-hidden>✨</span></div></div>}
          </div>
        </div>
        <p className="bg-slate-900 px-4 py-2 text-center text-xs font-black text-white/85 sm:hidden">↔ Posuň mapu prstem a objev další zastávky</p>
      </section>
      <section className="soft-card mt-6 grid overflow-hidden md:grid-cols-[20rem_1fr]">
        <div className="relative min-h-48 overflow-hidden sm:min-h-56"><Image src={card.guide} alt={`Průvodci světem ${card.title}`} fill sizes="(max-width: 768px) 100vw, 320px" className="object-cover transition duration-700 hover:scale-105" /></div>
        <div className="flex flex-col justify-center p-5 sm:p-8"><p className="eyebrow">Tvoji průvodci</p><h2 className="text-xl font-black sm:text-2xl">Čeká na tebe další objev</h2><p className="mt-2 text-sm text-slate-600 sm:text-base">{card.guideText}</p><div className="mt-4 flex gap-2 sm:mt-5" aria-label={`${progress} z ${maxStops} zastávek hotovo`}>{Array.from({ length: maxStops }, (_, index) => <span key={index} className={`h-3 flex-1 rounded-full transition-all ${index < progress ? "bg-emerald-500" : index === progress ? "map-progress-current bg-amber-400" : "bg-slate-200"}`} />)}</div><p className="mt-3 text-sm font-bold text-slate-500">{progress === maxStops ? "Celá výprava je dokončena! 🏆" : `Teď tě čeká zastávka ${progress + 1}.`}</p></div>
      </section>
      <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7" aria-label="Zastávky dobrodružství">
        {stops.map((stop, index) => {
          const completed = index < progress && index < maxStops;
          const current = index === progress && index < maxStops;
          const available = index <= progress;
          return <button key={stop.label} disabled={!available} onClick={() => subject === "logika" ? onLogic(stop.label, index) : onTopic(stop.label, index)} className={`soft-card flex min-h-24 flex-col items-center justify-center p-3 text-center transition hover:-translate-y-1 disabled:cursor-not-allowed ${completed ? "ring-2 ring-emerald-400" : current ? "ring-2 ring-amber-400" : "opacity-55"}`}><span className="text-3xl" aria-hidden>{stop.icon}</span><strong className="mt-1 text-sm">{stop.label}</strong><span className={`mt-1 text-[0.65rem] font-black uppercase tracking-wide ${completed ? "text-emerald-700" : current ? "text-amber-700" : "text-slate-500"}`}>{completed ? "Hotovo ✓" : current ? "Hraj teď" : "Zamčeno 🔒"}</span></button>;
        })}
      </section>
    </main>
  );
}


function RewardsShop({ state, onBack, onBuy }: { state: GameState; onBack: () => void; onBuy: (id: string) => void }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <button className="secondary-button px-4 py-2" onClick={onBack}>← Zpět</button>
      <div className="relative mt-6 min-h-80 overflow-hidden rounded-[2rem] text-white shadow-2xl"><Image src="/illustrations/reward-shop.png" alt="Moudrá sova nabízí dětem kouzelné odměny" fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover object-[67%_center]" /><div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/60 to-transparent" /><div className="relative z-10 flex min-h-80 max-w-md flex-col justify-end p-6 sm:p-8"><p className="text-xs font-black uppercase tracking-[0.16em] text-amber-300">Odměny</p><h1 className="mt-1 text-3xl font-black sm:text-4xl">Obchod u moudré sovy</h1><p className="mt-2 text-white/85">Mince získáváš za procvičování a denní mise.</p><div className="mt-5 flex w-fit items-center gap-2 rounded-full bg-white px-4 py-3 text-base font-black text-slate-900 shadow-lg">🪙 {state.coins} mincí</div></div></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward) => {
        const owned = state.unlockedRewards.includes(reward.id);
        const equipped = state.equippedReward === reward.id;
        return <article key={reward.id} className={`soft-card p-5 ${equipped ? "ring-2 ring-emerald-500" : ""}`}><div className="grid size-20 place-items-center rounded-3xl bg-violet-50 text-5xl">{reward.icon}</div><p className="mt-5 text-xs font-black uppercase tracking-wider text-violet-600">{reward.type}</p><h2 className="mt-1 text-xl font-black">{reward.name}</h2><p className="mt-1 min-h-10 text-sm text-slate-500">{reward.description}</p><button onClick={() => onBuy(reward.id)} disabled={!owned && state.coins < reward.cost} className={`mt-5 w-full rounded-xl px-4 py-3 font-black transition ${equipped ? "bg-emerald-100 text-emerald-800" : "bg-slate-900 text-white hover:-translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-400"}`}>{equipped ? "Právě nasazeno ✓" : owned ? "Nasadit" : `${reward.cost} mincí`}</button></article>;
      })}</div>
    </main>
  );
}

function ResultStat({ value, label }: { value: string; label: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3 sm:p-5"><strong className="block text-xl font-black sm:text-2xl">{value}</strong><span className="text-xs font-bold text-slate-500 sm:text-sm">{label}</span></div>;
}


function ParentArea({ state, onBack, onChange, onReset }: { state: GameState; onBack: () => void; onChange: (state: GameState) => void; onReset: () => void }) {
  const [pin, setPin] = useState("");
  const [newPin, setNewPin] = useState(state.profile.pin);
  const [authorized, setAuthorized] = useState(false);
  const [pinError, setPinError] = useState(false);
  const accuracy = state.totalQuestions ? Math.round((state.totalCorrect / state.totalQuestions) * 100) : 0;
  const weakQuestions = Object.entries(state.mistakes).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => questions.find((question) => question.id === id)).filter(Boolean) as Question[];
  const topics = [...new Set(questions.filter((question) => state.enabledSubjects.includes(question.subject)).map((question) => question.topic))].sort();
  const activityWeek = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = getLocalDate(date);
    const activity = state.activity.find((day) => day.date === key);
    return { key, label: new Intl.DateTimeFormat("cs", { weekday: "short" }).format(date), questions: activity?.questions ?? 0, minutes: activity?.minutes ?? 0 };
  }), [state.activity]);
  const maxDailyQuestions = Math.max(1, ...activityWeek.map((day) => day.questions));

  if (!authorized) {
    return <main className="mx-auto max-w-md px-4 py-12"><button className="secondary-button px-4 py-2" onClick={onBack}>← Zpět</button><section className="soft-card mt-6 p-7 text-center"><div className="mx-auto grid size-16 place-items-center rounded-2xl bg-slate-100 text-3xl">🔒</div><h1 className="mt-5 text-2xl font-black">Rodičovská zóna</h1><p className="mt-2 text-sm text-slate-500">Zadejte čtyřmístný PIN.</p><input className="text-field mt-6 text-center text-2xl tracking-[0.4em]" type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "")); setPinError(false); }} aria-label="Rodičovský PIN" autoFocus />{pinError && <p className="mt-2 text-sm font-bold text-red-600" role="alert">PIN není správný.</p>}<button className="primary-button mt-4 w-full" onClick={() => { if (pin === state.profile.pin) setAuthorized(true); else setPinError(true); }}>Odemknout</button></section></main>;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-center justify-between"><button className="secondary-button px-4 py-2" onClick={onBack}>← Zpět do hry</button><span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-black text-emerald-800">Odemčeno</span></div>
      <div className="mt-7"><p className="eyebrow">Rodičovský přehled</p><h1 className="text-3xl font-black sm:text-4xl">Jak se daří dítěti {state.profile.name}</h1></div>
      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-5"><ResultStat value={String(state.totalQuestions)} label="vyřešených úloh" /><ResultStat value={String(state.totalCorrect)} label="správných odpovědí" /><ResultStat value={`${accuracy} %`} label="celková úspěšnost" /><ResultStat value={`${state.totalMinutes} min`} label="čas procvičování" /><ResultStat value={String(state.sessions)} label="dokončených aktivit" /></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-5 sm:p-7"><p className="eyebrow">Výsledky podle předmětů</p><div className="mt-4 grid gap-4">{subjectCards.map((card) => { const stats = state.bySubject[card.id]; const rate = stats.attempted ? Math.round(stats.correct / stats.attempted * 100) : 0; return <div key={card.id}><div className="mb-2 flex justify-between font-bold"><span>{card.label}</span><span>{stats.attempted ? `${rate} %` : "Bez výsledku"}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${rate}%` }} /></div></div>; })}</div></section>
        <section className="soft-card p-5 sm:p-7"><p className="eyebrow">Doporučeno procvičit</p>{weakQuestions.length ? <ul className="mt-4 grid gap-3">{weakQuestions.map((question) => <li key={question.id} className="rounded-xl bg-amber-50 p-3"><strong className="block text-amber-900">{question.topic}</strong><span className="text-sm text-amber-800">{subjectLabel(question.subject)} · {question.prompt}</span></li>)}</ul> : <div className="mt-5 rounded-2xl bg-emerald-50 p-5 font-bold text-emerald-800">Zatím žádné časté chyby. Skvělý začátek.</div>}</section>
      </div>
      <section className="soft-card mt-6 p-5 sm:p-7"><p className="eyebrow">Aktivita za posledních sedm dní</p><div className="mt-5 grid grid-cols-7 gap-2">{activityWeek.map((day) => <div key={day.key} className="flex flex-col items-center"><div className="flex h-28 w-full items-end justify-center rounded-xl bg-slate-50 p-2"><div className="w-full max-w-8 rounded-lg bg-emerald-500" style={{ height: `${Math.max(day.questions ? 14 : 3, (day.questions / maxDailyQuestions) * 100)}%` }} aria-label={`${day.questions} úloh, ${day.minutes} minut`} /></div><strong className="mt-2 text-xs capitalize text-slate-600">{day.label}</strong><span className="text-xs text-slate-400">{day.questions}</span></div>)}</div><p className="mt-3 text-center text-xs font-semibold text-slate-500">Číslo pod dnem udává počet vyřešených úloh.</p></section>
      <section className="soft-card mt-6 p-5 sm:p-7"><p className="eyebrow">Nastavení procvičování</p><div className="mt-5 grid gap-5 sm:grid-cols-3"><label className="field-label">Školní třída<select className="text-field" value={state.profile.grade} onChange={(event) => onChange({ ...state, profile: { ...state.profile, grade: Number(event.target.value) } })}>{[1,2,3,4,5].map((grade) => <option key={grade} value={grade}>{grade}. třída</option>)}</select></label><label className="field-label">Denní cíl<select className="text-field" value={state.profile.dailyGoal} onChange={(event) => onChange({ ...state, profile: { ...state.profile, dailyGoal: Number(event.target.value) } })}><option value={5}>5 minut</option><option value={10}>10 minut</option><option value={15}>15 minut</option></select></label><label className="field-label">Téma na příště<select className="text-field" value={state.selectedTopic ?? ""} onChange={(event) => onChange({ ...state, selectedTopic: event.target.value || null })}><option value="">Automatický výběr</option>{topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}</select></label></div><fieldset><legend className="field-label">Zapnuté předměty</legend><div className="flex flex-wrap gap-2">{subjectCards.map((card) => { const active = state.enabledSubjects.includes(card.id); return <button key={card.id} onClick={() => onChange({ ...state, enabledSubjects: active ? state.enabledSubjects.filter((item) => item !== card.id) : [...state.enabledSubjects, card.id] })} className={`rounded-xl px-4 py-2 font-bold ${active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"}`} aria-pressed={active}>{card.label}</button>; })}</div></fieldset><div className="mt-6 max-w-sm"><label className="field-label">Změnit rodičovský PIN<input className="text-field" type="password" inputMode="numeric" maxLength={4} value={newPin} onChange={(event) => setNewPin(event.target.value.replace(/\D/g, "").slice(0, 4))} /></label><button className="secondary-button w-full" disabled={newPin.length !== 4 || newPin === state.profile.pin} onClick={() => onChange({ ...state, profile: { ...state.profile, pin: newPin } })}>Uložit nový PIN</button></div></section>
      <section className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-5 sm:p-7"><h2 className="font-black text-red-900">Resetovat výsledky</h2><p className="mt-1 text-sm text-red-700">Smaže profil, postup i odemčené odměny z tohoto zařízení.</p><button className="mt-4 rounded-xl bg-red-700 px-4 py-2 font-black text-white" onClick={() => { if (window.confirm("Opravdu chcete smazat celý profil a všechny výsledky?")) onReset(); }}>Smazat všechna data</button></section>
    </main>
  );
}
