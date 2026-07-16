import type {
  AdventureChallenge,
  AdventureChallengeDraft,
  AdventureDifficulty,
} from "@/types/adventure";

function inferAdventureDifficulty(challenge: AdventureChallengeDraft, easyChoices: number): AdventureDifficulty {
  if (challenge.difficulty) return challenge.difficulty;
  if (challenge.kind === "sequence") return 3;
  return easyChoices < 6 ? 1 : 2;
}

export function defineAdventureChallenges(challenges: AdventureChallengeDraft[]): AdventureChallenge[] {
  const easyChoicesByTopic = new Map<string, number>();
  return challenges.map((challenge) => {
    const easyChoices = easyChoicesByTopic.get(challenge.topic) ?? 0;
    const difficulty = inferAdventureDifficulty(challenge, easyChoices);
    if (difficulty === 1) easyChoicesByTopic.set(challenge.topic, easyChoices + 1);
    return { ...challenge, difficulty } as AdventureChallenge;
  });
}

export function selectAdventureChallenges(
  challenges: AdventureChallenge[],
  topic: string,
  trip: number,
  count = 5,
  maxDifficulty: AdventureDifficulty = 3,
) {
  if (count <= 0) return [];

  const pool = challenges
    .map((challenge, order) => ({ challenge, order }))
    .filter(({ challenge }) => challenge.topic === topic && challenge.difficulty <= maxDifficulty)
    .sort((first, second) => first.challenge.difficulty - second.challenge.difficulty || first.order - second.order)
    .map(({ challenge }) => challenge);

  if (!pool.length) return [];
  const normalizedTrip = Math.max(0, Math.trunc(trip));
  const tripsPerCycle = Math.ceil(pool.length / count);
  const start = (normalizedTrip % tripsPerCycle) * count;
  return pool.slice(start, start + count);
}

export function getAdventureSettings(grade: number, attempted: number, correct: number) {
  const successRate = attempted > 0 ? correct / attempted : 0;

  if (attempted < 12 || successRate < 0.75 || grade <= 2) {
    return { count: 3, maxDifficulty: 1 as AdventureDifficulty };
  }

  if (grade <= 3 || attempted < 24 || successRate < 0.85) {
    return { count: 4, maxDifficulty: 2 as AdventureDifficulty };
  }

  return { count: 5, maxDifficulty: 3 as AdventureDifficulty };
}

export function completedChallengesLabel(count: number) {
  if (count === 1) return "Dokončena 1 výzva";
  if (count >= 2 && count <= 4) return `Dokončeny ${count} výzvy`;
  return `Dokončeno ${count} výzev`;
}

export function mixAdventureOptions<T extends { label: string }>(options: T[], seed: string) {
  const score = (label: string) => {
    let value = 17;
    for (const character of `${seed}-${label}`) value = (value * 31 + character.charCodeAt(0)) >>> 0;
    return value;
  };
  return [...options].sort((first, second) => score(first.label) - score(second.label) || first.label.localeCompare(second.label, "cs"));
}

export function getDisplayedAdventureOptions(challenge: AdventureChallenge) {
  const mixed = mixAdventureOptions(challenge.options, challenge.id);
  if (challenge.kind !== "choice" || challenge.difficulty > 1 || mixed.length <= 3) return mixed;

  const answer = mixed.find((option) => option.label === challenge.answer);
  if (!answer) return mixed.slice(0, 3);
  const distractors = mixed.filter((option) => option.label !== challenge.answer).slice(0, 2);
  return mixAdventureOptions([answer, ...distractors], `${challenge.id}-easy`);
}
