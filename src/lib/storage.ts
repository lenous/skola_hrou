import type { GameState } from "@/types/game";

const STORAGE_KEY = "skola-hrou-state-v1";

export function loadGameState(): GameState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;
    const state = JSON.parse(value) as GameState;
    const badges = new Set(state.badges ?? []);
    if (state.sessions > 0) badges.add("first-adventure");
    if (state.totalQuestions >= 50) badges.add("fifty-questions");
    if (state.streak >= 3) badges.add("three-day-streak");
    if (state.unlockedRewards.length >= 3) badges.add("collector");
    return {
      ...state,
      badges: [...badges],
      lastSubject: state.lastSubject ?? null,
    };
  } catch {
    return null;
  }
}

export function saveGameState(state: GameState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearGameState() {
  localStorage.removeItem(STORAGE_KEY);
}
