"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { badges as badgeCatalog } from "@/data/badges";
import { questions } from "@/data/questions";
import { rewards } from "@/data/rewards";
import { calculateRewards, createInitialState, evaluateAnswer, getLocalDate, selectQuestions, subjectLabel, updateStreak } from "@/lib/game";
import { clearGameState, loadGameState, saveGameState } from "@/lib/storage";
import type { ChildProfile, GameState, Question, SessionOutcome, Subject } from "@/types/game";

type Screen =
  | { name: "home" }
  | { name: "practice"; subject: Question["subject"] }
  | { name: "memory" }
  | { name: "rewards" }
  | { name: "parent" };

const subjectCards = [
  { id: "cestina" as const, title: "Kouzelný les", label: "Čeština", icon: "🌿", color: "forest" },
  { id: "matematika" as const, title: "Ostrov čísel", label: "Matematika", icon: "🏝️", color: "ocean" },
  { id: "prvouka" as const, title: "Město poznání", label: "Prvouka", icon: "🏘️", color: "sun" },
  { id: "logika" as const, title: "Dílna hlavolamů", label: "Logika", icon: "🧩", color: "berry" },
];

const upcomingLogicGames = [
  { name: "Číselná řada", icon: "🔢" },
  { name: "Najdi odlišný obrázek", icon: "🔍" },
  { name: "Jednoduché bludiště", icon: "🌀" },
  { name: "Přiřazování dvojic", icon: "🔗" },
  { name: "Zapamatuj si pořadí", icon: "🧠" },
];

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

  const finishSession = (outcome: SessionOutcome) => {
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
      };
    });
  };

  const finishMemory = () => {
    setState((current) => {
      if (!current) return current;
      const today = getLocalDate();
      const oldActivity = current.activity.filter((day) => day.date !== today);
      const previousToday = current.activity.find((day) => day.date === today);
      const earnedBadges = new Set(current.badges ?? []);
      earnedBadges.add("first-adventure");
      earnedBadges.add("memory-master");
      return {
        ...current,
        stars: current.stars + 5,
        coins: current.coins + 8,
        streak: updateStreak(current.lastActiveDate, today, current.streak),
        lastActiveDate: today,
        lastSubject: "logika",
        badges: [...earnedBadges],
        sessions: current.sessions + 1,
        totalMinutes: current.totalMinutes + 1,
        activity: [
          ...oldActivity,
          {
            date: today,
            questions: previousToday?.questions ?? 0,
            correct: previousToday?.correct ?? 0,
            minutes: (previousToday?.minutes ?? 0) + 1,
          },
        ].slice(-30),
        bySubject: {
          ...current.bySubject,
          logika: {
            attempted: current.bySubject.logika.attempted + 1,
            correct: current.bySubject.logika.correct + 1,
          },
        },
      };
    });
  };

  const openSubject = (subject: Subject) => {
    if (subject === "logika") setScreen({ name: "memory" });
    else setScreen({ name: "practice", subject });
  };

  return (
    <div className="min-h-screen bg-[#f8faf5] text-slate-800">
      <Header state={state} onHome={() => setScreen({ name: "home" })} onParent={() => setScreen({ name: "parent" })} />
      {screen.name === "home" && <Dashboard state={state} onSubject={openSubject} onRewards={() => setScreen({ name: "rewards" })} />}
      {screen.name === "practice" && (
        <Practice
          key={screen.subject}
          state={state}
          subject={screen.subject}
          onBack={() => setScreen({ name: "home" })}
          onComplete={finishSession}
        />
      )}
      {screen.name === "memory" && <MemoryGame onBack={() => setScreen({ name: "home" })} onComplete={finishMemory} />}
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
        <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md justify-around rounded-t-3xl border border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:bottom-5 sm:rounded-3xl" aria-label="Hlavní navigace">
          <button className="nav-button text-emerald-700" onClick={() => setScreen({ name: "home" })}><span>🏡</span>Domů</button>
          <button className="nav-button" onClick={() => setScreen({ name: "rewards" })}><span>🎁</span>Odměny</button>
          <button className="nav-button" onClick={() => setScreen({ name: "memory" })}><span>🧠</span>Pexeso</button>
        </nav>
      )}
    </div>
  );
}

function Header({ state, onHome, onParent }: { state: GameState; onHome: () => void; onParent: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-[#f8faf5]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button onClick={onHome} className="flex items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600" aria-label="Přejít domů">
          <span className="grid size-10 place-items-center rounded-2xl text-xl shadow-sm" style={{ backgroundColor: state.profile.color }}>🦉</span>
          <span className="text-left leading-tight"><strong className="block text-lg text-slate-900">Škola hrou</strong><span className="text-xs font-semibold text-emerald-700">Každý den nový objev</span></span>
        </button>
        <div className="flex items-center gap-2">
          <div className="stat-pill" aria-label={`${state.stars} hvězdiček`}>⭐ <strong>{state.stars}</strong></div>
          <div className="stat-pill" aria-label={`${state.coins} mincí`}>🪙 <strong>{state.coins}</strong></div>
          <button onClick={onParent} className="grid size-10 place-items-center rounded-full bg-white text-lg shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5" aria-label="Rodičovská zóna">⚙️</button>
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
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid size-20 place-items-center rounded-[2rem] bg-emerald-600 text-4xl shadow-xl shadow-emerald-200">🦉</div>
          <p className="mb-2 font-bold text-emerald-700">Vítej ve Škole hrou</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">Připravme tvoji výpravu</h1>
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
    <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 sm:pt-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 p-6 text-white shadow-xl shadow-emerald-100 sm:p-9">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-1 font-bold text-emerald-100">Ahoj, {state.profile.name}! 👋</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Co dnes společně objevíme?</h1>
          <p className="mt-3 max-w-xl text-emerald-50">Stačí pár minut. Každá odpověď posune tvoji výpravu o kousek dál.</p>
          <button className="mt-6 rounded-2xl bg-white px-6 py-3 font-black text-emerald-700 shadow-lg transition hover:-translate-y-0.5" onClick={() => onSubject(continueSubject)}>Pokračovat: {subjectLabel(continueSubject)} <span aria-hidden>→</span></button>
        </div>
        <div className="absolute -bottom-6 right-6 hidden size-48 place-items-center rounded-full text-[8rem] drop-shadow-2xl sm:grid" style={{ backgroundColor: `${state.profile.color}55` }} aria-hidden>{state.profile.avatar}<span className="absolute -right-1 top-3 text-5xl">{equipped?.icon}</span></div>
        <div className="absolute -right-12 -top-12 size-52 rounded-full bg-white/10" /><div className="absolute bottom-4 right-48 size-20 rounded-full bg-yellow-300/20" />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="soft-card p-5 sm:p-7">
          <div className="mb-5 flex items-end justify-between"><div><p className="eyebrow">Dnešní mise</p><h2 className="text-xl font-black">Vyřeš 5 úloh</h2></div><span className="rounded-xl bg-amber-100 px-3 py-2 text-sm font-black text-amber-800">+10 🪙</span></div>
          <div className="h-4 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={state.dailyMission.progress} aria-valuemin={0} aria-valuemax={state.dailyMission.target} aria-label="Průběh denní mise"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all" style={{ width: `${missionPercent}%` }} /></div>
          <div className="mt-3 flex justify-between text-sm font-bold text-slate-500"><span>{state.dailyMission.claimed ? "Mise splněna! 🎉" : "Jen tak dál!"}</span><span>{state.dailyMission.progress}/{state.dailyMission.target}</span></div>
        </section>
        <section className="soft-card flex items-center gap-5 p-5 sm:p-7"><div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-orange-100 text-3xl">🔥</div><div><p className="eyebrow">Série</p><p className="text-3xl font-black">{state.streak} {state.streak === 1 ? "den" : state.streak < 5 ? "dny" : "dní"}</p><p className="text-sm text-slate-500">Pravidelnost je tvoje superschopnost.</p></div></section>
      </div>

      <section className="mt-10">
        <div className="mb-5"><p className="eyebrow">Herní mapa</p><h2 className="text-2xl font-black sm:text-3xl">Vyber si dobrodružství</h2></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjectCards.map((card) => {
            const enabled = state.enabledSubjects.includes(card.id);
            const stats = state.bySubject[card.id];
            const rate = stats.attempted ? Math.round((stats.correct / stats.attempted) * 100) : 0;
            return (
              <button key={card.id} disabled={!enabled} onClick={() => onSubject(card.id)} className={`subject-card ${card.color} text-left disabled:cursor-not-allowed disabled:opacity-45`}>
                <span className="subject-icon" aria-hidden>{card.icon}</span><span className="mt-7 block text-xs font-black uppercase tracking-[0.16em] opacity-75">{card.label}</span><strong className="mt-1 block text-xl">{card.title}</strong><span className="mt-4 flex items-center justify-between text-sm font-bold"><span>{stats.attempted ? `${rate} % úspěšnost` : "Nová výprava"}</span><span className="grid size-8 place-items-center rounded-full bg-white/65">→</span></span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="soft-card p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">Posledních 7 dní</p><h2 className="text-xl font-black">Tvoje pravidelnost</h2></div><span className="text-2xl" aria-hidden>🌱</span></div>
          <div className="grid grid-cols-7 gap-2">{week.map((day) => <div key={day.key} className="text-center"><div className={`mx-auto grid size-10 place-items-center rounded-full text-lg ${day.active ? "bg-emerald-500 text-white shadow-md shadow-emerald-200" : "bg-slate-100 text-slate-300"}`}>{day.active ? "✓" : "·"}</div><span className="mt-2 block text-xs font-bold uppercase text-slate-500">{day.label}</span></div>)}</div>
        </section>
        <button onClick={onRewards} className="group soft-card flex items-center gap-5 p-5 text-left transition hover:-translate-y-1 hover:shadow-xl sm:p-7"><div className="grid size-20 shrink-0 place-items-center rounded-3xl bg-violet-100 text-4xl transition group-hover:rotate-6">🎁</div><div><p className="eyebrow">Obchod s odměnami</p><h2 className="text-xl font-black">Máš {state.coins} mincí</h2><p className="mt-1 text-sm text-slate-500">Odemkni parťákovi nový doplněk.</p></div></button>
      </div>
      <section className="mt-8 soft-card p-5 sm:p-7">
        <div className="flex items-center justify-between"><div><p className="eyebrow">Poslední úspěchy</p><h2 className="text-xl font-black">Tvoje odznaky</h2></div><span className="text-3xl" aria-hidden>🏅</span></div>
        {recentBadges.length ? <div className="mt-5 grid gap-3 sm:grid-cols-3">{recentBadges.map((badge) => <div key={badge.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-100 text-2xl">{badge.icon}</span><span><strong className="block">{badge.name}</strong><span className="text-xs font-semibold text-slate-500">{badge.description}</span></span></div>)}</div> : <p className="mt-4 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-800">První odznak získáš po dokončení aktivity.</p>}
      </section>
    </main>
  );
}

function Practice({ state, subject, onBack, onComplete }: { state: GameState; subject: Question["subject"]; onBack: () => void; onComplete: (outcome: SessionOutcome) => void }) {
  const sessionQuestions = useMemo(() => selectQuestions(questions, state.profile.grade, subject, 7, state.mistakes, state.selectedTopic), [state.profile.grade, state.mistakes, state.selectedTopic, subject]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<SessionOutcome["answers"]>([]);
  const [result, setResult] = useState<SessionOutcome | null>(null);
  const startedAt = useRef<number | null>(null);
  const question = sessionQuestions[index];

  if (!question) return <main className="mx-auto max-w-2xl px-4 py-12"><button onClick={onBack} className="secondary-button">← Zpět</button><div className="soft-card mt-6 p-8 text-center"><div className="text-5xl">🧭</div><h1 className="mt-4 text-2xl font-black">Pro toto téma zatím nejsou úlohy.</h1></div></main>;

  if (result) {
    const correct = result.answers.filter((answer) => answer.correct).length;
    const percent = Math.round((correct / result.answers.length) * 100);
    const weakTopics = [...new Set(result.answers.filter((answer) => !answer.correct).map((answer) => answer.topic))];
    const masteredTopics = [...new Set(result.answers.filter((answer) => answer.correct).map((answer) => answer.topic))].filter((topic) => !weakTopics.includes(topic));
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
        <section className="soft-card overflow-hidden text-center">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 px-6 py-10 text-white"><div className="text-7xl">{percent === 100 ? "🏆" : percent >= 70 ? "🌟" : "🌱"}</div><h1 className="mt-4 text-3xl font-black">{percent === 100 ? "Mistrovská práce!" : percent >= 70 ? "Skvělá výprava!" : "Každý pokus se počítá!"}</h1><p className="mt-2 text-emerald-50">Dokončeno {subjectLabel(subject).toLocaleLowerCase("cs")}.</p></div>
          <div className="p-6 sm:p-9"><div className="grid grid-cols-3 gap-3"><ResultStat value={`${correct}/${result.answers.length}`} label="správně" /><ResultStat value={`${percent} %`} label="úspěšnost" /><ResultStat value={`+${result.stars}`} label="hvězdiček" /></div><div className="mt-6 rounded-2xl bg-amber-50 p-4 font-bold text-amber-900">Získáváš také +{result.coins} mincí 🪙</div>{masteredTopics.length > 0 && <div className="mt-6 text-left"><p className="text-sm font-black uppercase tracking-wider text-emerald-700">Dnes zvládnuto</p><div className="mt-2 flex flex-wrap gap-2">{masteredTopics.map((topic) => <span key={topic} className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">✓ {topic}</span>)}</div></div>}{weakTopics.length > 0 ? <div className="mt-6 text-left"><p className="text-sm font-black uppercase tracking-wider text-slate-400">Ještě potrénujeme</p><div className="mt-2 flex flex-wrap gap-2">{weakTopics.map((topic) => <span key={topic} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">{topic}</span>)}</div></div> : <p className="mt-6 font-bold text-emerald-700">Všechna témata máš dnes skvěle zvládnutá.</p>}<button className="primary-button mt-8 w-full" onClick={onBack}>Zpět na mapu</button></div>
        </section>
      </main>
    );
  }

  const correct = answered && evaluateAnswer(question, selected);
  const confirm = () => {
    if (!selected || answered) return;
    if (startedAt.current === null) startedAt.current = Date.now();
    const isCorrect = evaluateAnswer(question, selected);
    setAnswers((current) => [...current, { questionId: question.id, subject: question.subject, topic: question.topic, correct: isCorrect }]);
    setAnswered(true);
  };
  const next = () => {
    if (!answered) return;
    if (index < sessionQuestions.length - 1) {
      setIndex((current) => current + 1);
      setSelected("");
      setAnswered(false);
      return;
    }
    const correctCount = answers.filter((answer) => answer.correct).length;
    const reward = calculateRewards(correctCount, answers.length);
    const outcome = { answers, ...reward, minutes: Math.max(1, Math.round((Date.now() - (startedAt.current ?? Date.now())) / 60000)) };
    onComplete(outcome);
    setResult(outcome);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-7 sm:py-12">
      <div className="mb-5 flex items-center justify-between"><button onClick={onBack} className="secondary-button px-4 py-2" aria-label="Ukončit procvičování">← Zpět</button><div className="text-sm font-black text-slate-500">{subjectLabel(subject)} · {index + 1} z {sessionQuestions.length}</div></div>
      <div className="mb-6 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={sessionQuestions.length} aria-label="Průběh procvičování"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${((index + 1) / sessionQuestions.length) * 100}%` }} /></div>
      <section className="soft-card p-6 sm:p-10">
        <div className="mb-6 flex items-center justify-between"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-700">{question.topic}</span><span className="text-sm font-bold text-slate-400">Obtížnost {"●".repeat(question.difficulty)}{"○".repeat(3 - question.difficulty)}</span></div>
        <h1 className="text-2xl font-black leading-snug sm:text-3xl">{question.prompt}</h1>
        <div className="mt-8 grid gap-3" role="group" aria-label="Možnosti odpovědi">{question.options.map((option, optionIndex) => {
          const chosen = selected === option;
          const isAnswer = answered && option === question.answer;
          const isWrongChoice = answered && chosen && !isAnswer;
          return <button key={option} disabled={answered} onClick={() => setSelected(option)} className={`answer-button ${chosen ? "chosen" : ""} ${isAnswer ? "correct" : ""} ${isWrongChoice ? "wrong" : ""}`} aria-pressed={chosen}><span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{isAnswer && <span className="ml-auto" aria-label="Správná odpověď">✓</span>}{isWrongChoice && <span className="ml-auto" aria-label="Nesprávná odpověď">×</span>}</button>;
        })}</div>
        {answered && <div className={`mt-6 rounded-2xl border p-5 ${correct ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-950"}`} role="status"><p className="font-black">{correct ? "Výborně! To se povedlo. 🎉" : "To nevadí, už víš něco nového. 💡"}</p><p className="mt-1 text-sm font-medium">{question.explanation}</p></div>}
        <button className="primary-button mt-7 w-full" disabled={!selected} onClick={answered ? next : confirm}>{answered ? (index === sessionQuestions.length - 1 ? "Zobrazit výsledek" : "Další úloha →") : "Potvrdit odpověď"}</button>
      </section>
    </main>
  );
}

function ResultStat({ value, label }: { value: string; label: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3 sm:p-5"><strong className="block text-xl font-black sm:text-2xl">{value}</strong><span className="text-xs font-bold text-slate-500 sm:text-sm">{label}</span></div>;
}

function RewardsShop({ state, onBack, onBuy }: { state: GameState; onBack: () => void; onBuy: (id: string) => void }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <button className="secondary-button px-4 py-2" onClick={onBack}>← Zpět</button>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Odměny</p><h1 className="text-3xl font-black sm:text-4xl">Obchod u moudré sovy</h1><p className="mt-2 text-slate-600">Mince získáváš za procvičování a denní mise.</p></div><div className="stat-pill w-fit px-4 py-3 text-base">🪙 <strong>{state.coins} mincí</strong></div></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward) => {
        const owned = state.unlockedRewards.includes(reward.id);
        const equipped = state.equippedReward === reward.id;
        return <article key={reward.id} className={`soft-card p-5 ${equipped ? "ring-2 ring-emerald-500" : ""}`}><div className="grid size-20 place-items-center rounded-3xl bg-violet-50 text-5xl">{reward.icon}</div><p className="mt-5 text-xs font-black uppercase tracking-wider text-violet-600">{reward.type}</p><h2 className="mt-1 text-xl font-black">{reward.name}</h2><p className="mt-1 min-h-10 text-sm text-slate-500">{reward.description}</p><button onClick={() => onBuy(reward.id)} disabled={!owned && state.coins < reward.cost} className={`mt-5 w-full rounded-xl px-4 py-3 font-black transition ${equipped ? "bg-emerald-100 text-emerald-800" : "bg-slate-900 text-white hover:-translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-400"}`}>{equipped ? "Právě nasazeno ✓" : owned ? "Nasadit" : `${reward.cost} mincí`}</button></article>;
      })}</div>
    </main>
  );
}

function MemoryGame({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const symbols = ["🍎", "🚀", "🐝", "🌈", "🎨", "⚽"];
  const [cards, setCards] = useState(() => [...symbols, ...symbols].sort(() => Math.random() - 0.5).map((symbol, index) => ({ id: index, symbol })));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);

  const choose = (index: number) => {
    if (open.length === 2 || open.includes(index) || matched.includes(index)) return;
    if (open.length === 0) {
      setOpen([index]);
      return;
    }

    const first = open[0];
    setMoves((current) => current + 1);
    if (cards[first].symbol === cards[index].symbol) {
      const nextMatched = [...matched, first, index];
      setMatched(nextMatched);
      setOpen([]);
      if (nextMatched.length === cards.length) {
        setFinished(true);
        onComplete();
      }
      return;
    }

    setOpen([first, index]);
    window.setTimeout(() => setOpen([]), 700);
  };
  const restart = () => {
    setCards([...symbols, ...symbols].sort(() => Math.random() - 0.5).map((symbol, index) => ({ id: index, symbol })));
    setOpen([]); setMatched([]); setMoves(0); setFinished(false);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <button className="secondary-button px-4 py-2" onClick={onBack}>← Zpět</button>
      <div className="mt-6 text-center"><p className="eyebrow">Dílna hlavolamů</p><h1 className="text-3xl font-black sm:text-4xl">Obrázkové pexeso</h1><p className="mt-2 text-slate-600">Najdi všechny dvojice na co nejméně tahů.</p></div>
      <section className="soft-card mt-7 p-4 sm:p-7"><div className="mb-5 flex items-center justify-between"><span className="font-black">Tahy: {moves}</span><span className="font-black text-emerald-700">Dvojice: {matched.length / 2}/{symbols.length}</span></div><div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{cards.map((card, index) => {
        const visible = open.includes(index) || matched.includes(index);
        return <button key={card.id} onClick={() => choose(index)} className={`aspect-square rounded-2xl text-3xl shadow-sm transition duration-300 sm:text-5xl ${visible ? "rotate-0 bg-emerald-50 ring-2 ring-emerald-300" : "bg-gradient-to-br from-violet-500 to-indigo-600 text-transparent hover:-translate-y-1"}`} aria-label={visible ? `Karta ${card.symbol}` : "Skrytá karta"} aria-pressed={visible}>{visible ? card.symbol : "?"}</button>;
      })}</div>{finished && <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-center" role="status"><div className="text-4xl">🎉</div><p className="mt-2 text-xl font-black">Pexeso hotovo za {moves} tahů!</p><p className="text-sm font-bold text-amber-800">Získáváš 5 hvězdiček a 8 mincí.</p><button className="primary-button mt-4" onClick={restart}>Hrát znovu</button></div>}</section>
      <section className="soft-card mt-6 p-5 sm:p-7"><p className="eyebrow">Další hry v dílně</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{upcomingLogicGames.map((game) => <div key={game.name} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-slate-500"><span className="grid size-11 place-items-center rounded-xl bg-white text-2xl shadow-sm" aria-hidden>{game.icon}</span><span><strong className="block text-slate-700">{game.name}</strong><span className="text-xs font-bold uppercase tracking-wide">Připraveno pro další verzi</span></span></div>)}</div></section>
    </main>
  );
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
