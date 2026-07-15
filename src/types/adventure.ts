export type AdventureOption = {
  label: string;
  icon: string;
};

type AdventureChallengeBase = {
  id: string;
  topic: string;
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
