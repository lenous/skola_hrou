"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QuestionVisual } from "@/components/question-visual";
import { WorldScene } from "@/components/world-scene";
import { questions } from "@/data/questions";
import { worlds } from "@/data/worlds";
import { earnedStars, pickSession, updateHistory } from "@/lib/game";
import type { Question, WorldId } from "@/types/game";

type Screen = "home" | "play" | "result";

type SavedProgress = {
  stars: number;
  history: Record<WorldId, string[]>;
};

const EMPTY_PROGRESS: SavedProgress = {
  stars: 0,
  history: { forest: [], island: [], city: [], workshop: [] },
};

const STORAGE_KEY = "hrava-vyprava-progress-v1";

function loadProgress(): SavedProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return EMPTY_PROGRESS;
    const parsed = JSON.parse(stored) as Partial<SavedProgress>;
    return {
      stars: typeof parsed.stars === "number" ? parsed.stars : 0,
      history: {
        forest: parsed.history?.forest ?? [],
        island: parsed.history?.island ?? [],
        city: parsed.history?.city ?? [],
        workshop: parsed.history?.workshop ?? [],
      },
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function GameApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [progress, setProgress] = useState<SavedProgress>(EMPTY_PROGRESS);
  const [worldId, setWorldId] = useState<WorldId>("forest");
  const [session, setSession] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionStars, setSessionStars] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => setProgress(loadProgress()), 0);
    return () => {
      clearTimeout(loadTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const world = useMemo(
    () => worlds.find((candidate) => candidate.id === worldId) ?? worlds[0],
    [worldId],
  );

  function saveProgress(next: SavedProgress) {
    setProgress(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function clearPendingMove() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function goHome() {
    clearPendingMove();
    setSelectedAnswer(null);
    setScreen("home");
  }

  function startWorld(nextWorld: WorldId) {
    clearPendingMove();
    const nextSession = pickSession(questions, nextWorld, progress.history[nextWorld]);
    setWorldId(nextWorld);
    setSession(nextSession);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setCorrectCount(0);
    setSessionStars(0);
    setScreen("play");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function answer(index: number) {
    if (selectedAnswer !== null) return;
    const question = session[questionIndex];
    if (!question) return;

    const isCorrect = index === question.correct;
    const nextCorrectCount = correctCount + (isCorrect ? 1 : 0);
    setSelectedAnswer(index);
    setCorrectCount(nextCorrectCount);

    timerRef.current = setTimeout(
      () => {
        const isLast = questionIndex === session.length - 1;
        if (!isLast) {
          setQuestionIndex((current) => current + 1);
          setSelectedAnswer(null);
          return;
        }

        const gained = earnedStars(nextCorrectCount);
        const nextProgress: SavedProgress = {
          stars: progress.stars + gained,
          history: {
            ...progress.history,
            [worldId]: updateHistory(
              progress.history[worldId],
              session.map(({ id }) => id),
            ),
          },
        };
        saveProgress(nextProgress);
        setSessionStars(gained);
        setScreen("result");
      },
      isCorrect ? 850 : 1400,
    );
  }

  if (screen === "home") {
    return (
      <main className="home-shell">
        <header className="topbar">
          <div className="brand" aria-label="Hravá výprava">
            <span className="brand-star">★</span>
            <span>Hravá výprava</span>
          </div>
          <div className="star-counter" aria-label={`${progress.stars} získaných hvězd`}>
            <span>★</span>
            <strong>{progress.stars}</strong>
          </div>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">Dobrodružství na tři otázky</p>
            <h1>Ahoj! Kam dnes vyrazíme?</h1>
            <p>Vyber si svět. Pak už jen klepáš na odpovědi.</p>
          </div>
          <div className="welcome-mascot" aria-hidden="true">
            <span className="welcome-spark spark-one">✦</span>
            <span className="welcome-spark spark-two">★</span>
            <span className="mascot-face">🦊</span>
          </div>
        </section>

        <section className="world-grid" aria-label="Vyber si herní svět">
          {worlds.map((item, index) => (
            <button
              className={`world-card world-${item.id}`}
              key={item.id}
              onClick={() => startWorld(item.id)}
              style={{ "--delay": `${index * 80}ms` } as React.CSSProperties}
            >
              <div className="world-card-copy">
                <span className="world-kicker">{item.kicker}</span>
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <span className="world-play">Hrát <span aria-hidden="true">→</span></span>
              </div>
              <WorldScene world={item.id} compact />
            </button>
          ))}
        </section>

        <p className="home-hint"><span aria-hidden="true">☝️</span> Jedno klepnutí stačí. Hra pokračuje sama.</p>
      </main>
    );
  }

  if (screen === "result") {
    return (
      <main className={`result-shell theme-${worldId}`}>
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => <span key={index}>★</span>)}
        </div>
        <section className="result-card">
          <p className="eyebrow">{world.name}</p>
          <div className="result-mascot" aria-hidden="true">{world.icon}</div>
          <h1>Výprava je hotová!</h1>
          <p className="result-score">
            Získáváš <strong>{sessionStars} {sessionStars === 1 ? "hvězdu" : sessionStars < 5 ? "hvězdy" : "hvězd"}</strong>
          </p>
          <div className="earned-stars" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <span className={index < sessionStars ? "earned" : ""} key={index}>★</span>
            ))}
          </div>
          <p className="encouragement">
            {correctCount === 3 ? "Paráda, všechno správně!" : "Skvělá práce. Každou výpravou rosteš!"}
          </p>
          <div className="result-actions">
            <button className="primary-button" onClick={() => startWorld(worldId)}>Další výprava</button>
            <button className="secondary-button" onClick={goHome}>Vybrat jiný svět</button>
          </div>
        </section>
      </main>
    );
  }

  const question = session[questionIndex];
  if (!question) return null;
  const step = questionIndex + (selectedAnswer !== null ? 1 : 0);
  const isCorrect = selectedAnswer === question.correct;

  return (
    <main className={`game-shell theme-${worldId}`}>
      <header className="game-header">
        <button className="back-button" onClick={goHome} aria-label="Zpět na výběr světů">←</button>
        <div>
          <span>{world.kicker}</span>
          <strong>{world.name}</strong>
        </div>
        <div className="star-counter small"><span>★</span><strong>{progress.stars}</strong></div>
      </header>

      <section className="journey-card" aria-label={`Úkol ${questionIndex + 1} ze 3`}>
        <WorldScene world={worldId} />
        <div className="journey-track">
          <div className="track-line"><span style={{ width: `${step * 33.333}%` }} /></div>
          {[0, 1, 2, 3].map((point) => (
            <span className={`track-point ${point <= step ? "visited" : ""}`} key={point} aria-hidden="true">
              {point === 3 ? "🏆" : point + 1}
            </span>
          ))}
          <span className="moving-player" style={{ left: `${step * 33.333}%` }} aria-hidden="true">{world.icon}</span>
        </div>
      </section>

      <section className="question-card">
        <div className="question-heading">
          <span>Úkol {questionIndex + 1} ze 3</span>
          <div className="mini-progress" aria-hidden="true">
            {[0, 1, 2].map((dot) => <i className={dot <= questionIndex ? "active" : ""} key={dot} />)}
          </div>
        </div>

        <QuestionVisual visual={question.visual} world={worldId} />
        <h1>{question.prompt}</h1>

        <div className="answer-list" aria-label="Možné odpovědi">
          {question.answers.map((answerText, index) => {
            const chosen = selectedAnswer === index;
            const correct = selectedAnswer !== null && index === question.correct;
            const wrong = chosen && !correct;
            return (
              <button
                className={`answer-button ${correct ? "correct" : ""} ${wrong ? "wrong" : ""}`}
                disabled={selectedAnswer !== null}
                key={answerText}
                onClick={() => answer(index)}
              >
                <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                <strong>{answerText}</strong>
                <span className="answer-mark" aria-hidden="true">{correct ? "✓" : wrong ? "×" : ""}</span>
              </button>
            );
          })}
        </div>

        <div className={`feedback ${selectedAnswer === null ? "waiting" : isCorrect ? "success" : "try-again"}`} aria-live="polite">
          {selectedAnswer === null ? (
            <><span aria-hidden="true">☝️</span> Klepni na odpověď</>
          ) : isCorrect ? (
            <><span aria-hidden="true">⭐</span> Paráda! Jdeme dál…</>
          ) : (
            <><span aria-hidden="true">💡</span> Nevadí — správně je {question.answers[question.correct]}.</>
          )}
        </div>
      </section>
    </main>
  );
}
