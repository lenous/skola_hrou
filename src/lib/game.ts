import type { ChildProfile, GameState, Question, Subject } from "@/types/game";

const subjects: Subject[] = ["cestina", "matematika", "prvouka", "logika"];

export function normalizeMapProgress(progress: unknown): Record<Subject, number> {
  const stored = progress && typeof progress === "object" ? progress as Record<string, unknown> : {};

  return Object.fromEntries(subjects.map((subject) => {
    const value = stored[subject];
    const normalized = typeof value === "number" && Number.isFinite(value)
      ? Math.max(0, Math.min(7, Math.round(value)))
      : 0;
    return [subject, normalized];
  })) as Record<Subject, number>;
}

export function advanceMapProgress(
  progress: Record<Subject, number>,
  subject: Subject,
  stopIndex: number,
  maxStops = 7,
) {
  const normalized = normalizeMapProgress(progress);
  const current = Math.min(normalized[subject], maxStops);

  return {
    ...normalized,
    [subject]: stopIndex === current ? Math.min(current + 1, maxStops) : current,
  };
}

export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function evaluateAnswer(question: Question, answer: string) {
  return question.answer.trim().toLocaleLowerCase("cs") === answer.trim().toLocaleLowerCase("cs");
}

export function calculateRewards(correct: number, total: number) {
  const success = total === 0 ? 0 : correct / total;
  return {
    stars: correct * 2 + (success === 1 ? 3 : 0),
    coins: correct * 3 + (success >= 0.8 ? 5 : 0),
  };
}

export function updateStreak(lastActiveDate: string | null, currentDate: string, streak: number) {
  if (lastActiveDate === currentDate) return streak;
  if (!lastActiveDate) return 1;

  const previous = new Date(`${currentDate}T12:00:00`);
  previous.setDate(previous.getDate() - 1);
  return getLocalDate(previous) === lastActiveDate ? streak + 1 : 1;
}

export function selectQuestions(
  allQuestions: Question[],
  grade: number,
  subject: Question["subject"],
  count: number,
  mistakes: Record<string, number>,
  topic: string | null = null,
  random = Math.random,
) {
  const subjectQuestions = allQuestions.filter((question) => question.subject === subject);
  const exactGrade = subjectQuestions.filter((question) => question.grade === grade);
  const closestDistance = Math.min(...subjectQuestions.map((question) => Math.abs(question.grade - grade)));
  const closestGrade = subjectQuestions.filter((question) => Math.abs(question.grade - grade) === closestDistance);
  const gradePool = exactGrade.length >= Math.min(count, subjectQuestions.length)
    ? exactGrade
    : closestGrade.length >= Math.min(count, subjectQuestions.length)
      ? closestGrade
      : subjectQuestions;
  const topicQuestions = topic ? subjectQuestions.filter((question) => question.topic === topic) : [];
  const candidates = [...topicQuestions, ...gradePool.filter((question) => !topicQuestions.includes(question))];

  return candidates
    .map((question) => ({ question, priority: (question.topic === topic ? 1000 : 0) + (mistakes[question.id] ?? 0) * 100 + random() }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, count)
    .map(({ question }) => question);
}

export function createInitialState(profile: ChildProfile): GameState {
  const emptyStats = () => ({ attempted: 0, correct: 0 });
  return {
    profile,
    mapProgress: normalizeMapProgress(null),
    topicTrips: {},
    stars: 0,
    coins: 20,
    streak: 0,
    lastActiveDate: null,
    unlockedRewards: [],
    equippedReward: null,
    badges: [],
    lastSubject: null,
    sessions: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    totalMinutes: 0,
    bySubject: {
      cestina: emptyStats(),
      matematika: emptyStats(),
      prvouka: emptyStats(),
      logika: emptyStats(),
    },
    mistakes: {},
    activity: [],
    dailyMission: { date: getLocalDate(), target: 5, progress: 0, claimed: false },
    enabledSubjects: ["cestina", "matematika", "prvouka", "logika"],
    selectedTopic: null,
  };
}

export function subjectLabel(subject: Subject) {
  return {
    cestina: "Čeština",
    matematika: "Matematika",
    prvouka: "Prvouka",
    logika: "Logika",
  }[subject];
}
