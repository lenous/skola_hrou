export type Subject = "cestina" | "matematika" | "prvouka" | "logika";

export type Question = {
  id: string;
  subject: Exclude<Subject, "logika">;
  grade: number;
  difficulty: 1 | 2 | 3;
  topic: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
};

export type ChildProfile = {
  name: string;
  grade: number;
  color: string;
  avatar: string;
  dailyGoal: number;
  pin: string;
};

export type SubjectStats = {
  attempted: number;
  correct: number;
};

export type ActivityDay = {
  date: string;
  questions: number;
  correct: number;
  minutes: number;
};

export type DailyMission = {
  date: string;
  target: number;
  progress: number;
  claimed: boolean;
};

export type GameState = {
  profile: ChildProfile;
  mapProgress: Record<Subject, number>;
  topicTrips: Record<string, number>;
  stars: number;
  coins: number;
  streak: number;
  lastActiveDate: string | null;
  unlockedRewards: string[];
  equippedReward: string | null;
  badges: string[];
  lastSubject: Subject | null;
  sessions: number;
  totalQuestions: number;
  totalCorrect: number;
  totalMinutes: number;
  bySubject: Record<Subject, SubjectStats>;
  mistakes: Record<string, number>;
  activity: ActivityDay[];
  dailyMission: DailyMission;
  enabledSubjects: Subject[];
  selectedTopic: string | null;
};

export type AnswerRecord = {
  questionId: string;
  subject: Subject;
  topic: string;
  correct: boolean;
};

export type SessionOutcome = {
  answers: AnswerRecord[];
  stars: number;
  coins: number;
  minutes: number;
};

export type Reward = {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  type: "doplněk" | "pozadí";
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
};
