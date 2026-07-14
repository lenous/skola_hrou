import type { GameState } from "@/types/game";

const STORAGE_KEY = "skola-hrou-state-v1";

export function loadGameState(): GameState | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? (JSON.parse(value) as GameState) : null;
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
