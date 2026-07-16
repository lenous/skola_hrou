export type AdventureOption = {
  label: string;
  icon: string;
};

export type AdventureDifficulty = 1 | 2 | 3;

type AdventureChallengeBase = {
  id: string;
  topic: string;
  difficulty: AdventureDifficulty;
  title: string;
  prompt: string;
  preview?: string;
  options: AdventureOption[];
  explanation: string;
};

export type AdventureChallenge = AdventureChallengeBase & (
  | { kind: "choice"; answer: string }
  | { kind: "sequence"; answer: string[] }
);

type AdventureChallengeDraftBase = Omit<AdventureChallengeBase, "difficulty"> & {
  difficulty?: AdventureDifficulty;
};

export type AdventureChallengeDraft = AdventureChallengeDraftBase & (
  | { kind: "choice"; answer: string }
  | { kind: "sequence"; answer: string[] }
);
