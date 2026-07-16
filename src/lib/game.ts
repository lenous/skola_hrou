import type { Question, WorldId } from "@/types/game";

export const SESSION_SIZE = 3;
export const HISTORY_SIZE = 12;

export function pickSession(
  questions: Question[],
  world: WorldId,
  recentIds: string[],
  random = Math.random,
): Question[] {
  const worldQuestions = questions.filter((question) => question.world === world);
  const unseen = worldQuestions.filter((question) => !recentIds.includes(question.id));
  const candidates = unseen.length >= SESSION_SIZE ? unseen : worldQuestions;

  return [...candidates]
    .map((question) => ({ question, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, SESSION_SIZE)
    .map(({ question }) => question);
}

export function updateHistory(previous: string[], played: string[]): string[] {
  return [...previous.filter((id) => !played.includes(id)), ...played].slice(-HISTORY_SIZE);
}

export function earnedStars(correctAnswers: number): number {
  return Math.max(1, Math.min(SESSION_SIZE, correctAnswers));
}
