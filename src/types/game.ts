export type WorldId = "forest" | "island" | "city" | "workshop";

export type Visual =
  | { kind: "emoji"; items: string[]; caption?: string }
  | { kind: "number"; value: string }
  | { kind: "word"; value: string }
  | { kind: "pattern"; items: string[] }
  | { kind: "clock"; hour: number; minute: number };

export type Question = {
  id: string;
  world: WorldId;
  prompt: string;
  answers: [string, string, string];
  correct: number;
  explanation: string;
  visual: Visual;
};

export type World = {
  id: WorldId;
  name: string;
  kicker: string;
  description: string;
  color: string;
  dark: string;
  icon: string;
};
