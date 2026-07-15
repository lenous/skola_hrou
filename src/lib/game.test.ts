import { afterEach, describe, expect, it, vi } from "vitest";
import { questions } from "@/data/questions";
import {
  advanceMapProgress,
  calculateRewards,
  createInitialState,
  evaluateAnswer,
  normalizeMapProgress,
  selectQuestions,
  updateStreak,
} from "@/lib/game";
import { loadGameState } from "@/lib/storage";

afterEach(() => vi.unstubAllGlobals());

describe("vyhodnocení odpovědí", () => {
  it("pozná správnou odpověď i bez ohledu na velikost písmen", () => {
    const question = questions.find((item) => item.id === "p1")!;
    expect(evaluateAnswer(question, "KOČKA")).toBe(true);
    expect(evaluateAnswer(question, "kapr")).toBe(false);
  });
});

describe("odměny", () => {
  it("přidělí hvězdičky, mince a bonus za bezchybnou sérii", () => {
    expect(calculateRewards(5, 5)).toEqual({ stars: 13, coins: 20 });
  });

  it("nepřidělí bonus při slabším výsledku", () => {
    expect(calculateRewards(2, 5)).toEqual({ stars: 4, coins: 6 });
  });
});

describe("série dní", () => {
  it("zvýší sérii při procvičování následující den", () => {
    expect(updateStreak("2026-07-13", "2026-07-14", 4)).toBe(5);
  });

  it("zachová sérii při dalším procvičování ve stejný den", () => {
    expect(updateStreak("2026-07-14", "2026-07-14", 4)).toBe(4);
  });

  it("po vynechaném dni začne novou sérii", () => {
    expect(updateStreak("2026-07-11", "2026-07-14", 4)).toBe(1);
  });
});

describe("výběr úloh", () => {
  it("vybírá úlohy pro zvolenou třídu", () => {
    const selected = selectQuestions(questions, 2, "matematika", 5, {}, null, () => 0.5);
    expect(selected).toHaveLength(5);
    expect(selected.every((question) => question.grade === 2)).toBe(true);
  });

  it("pro třídu bez vlastního obsahu použije nejbližší dostupný ročník", () => {
    const firstGrade = selectQuestions(questions, 1, "matematika", 5, {}, null, () => 0.5);
    const fifthGrade = selectQuestions(questions, 5, "matematika", 5, {}, null, () => 0.5);
    expect(firstGrade.every((question) => question.grade === 2)).toBe(true);
    expect(fifthGrade.every((question) => question.grade === 3)).toBe(true);
  });

  it("upřednostní úlohu, ve které dítě chybuje", () => {
    const selected = selectQuestions(questions, 2, "cestina", 1, { c7: 3 }, null, () => 0);
    expect(selected[0].id).toBe("c7");
  });

  it("začne tématem vybraným na mapě", () => {
    const selected = selectQuestions(questions, 2, "matematika", 7, {}, "peníze", () => 0.5);
    expect(selected[0].topic).toBe("peníze");
  });
});

describe("vzorový obsah", () => {
  it("obsahuje požadovaný počet úloh pro každý předmět", () => {
    expect(questions.filter((question) => question.subject === "cestina")).toHaveLength(20);
    expect(questions.filter((question) => question.subject === "matematika")).toHaveLength(20);
    expect(questions.filter((question) => question.subject === "prvouka")).toHaveLength(15);
  });
});

describe("nový profil", () => {
  it("začíná bez odznaků, posledního předmětu a postupu na mapách", () => {
    const state = createInitialState({ name: "Sofie", grade: 2, color: "#14b8a6", avatar: "🦊", dailyGoal: 10, pin: "1234" });
    expect(state.badges).toEqual([]);
    expect(state.lastSubject).toBeNull();
    expect(state.mapProgress).toEqual({ cestina: 0, matematika: 0, prvouka: 0, logika: 0 });
    expect(state.topicTrips).toEqual({});
  });
});

describe("postup na mapě", () => {
  const emptyProgress = { cestina: 0, matematika: 0, prvouka: 0, logika: 0 };

  it("doplní chybějící nebo neplatný postup a hodnoty omezí na rozsah mapy", () => {
    expect(normalizeMapProgress({ cestina: 2.6, matematika: -4, prvouka: 12, logika: "3" })).toEqual({
      cestina: 3,
      matematika: 0,
      prvouka: 7,
      logika: 0,
    });
    expect(normalizeMapProgress(undefined)).toEqual(emptyProgress);
  });

  it("odemkne další zastávku jen v dokončeném světě", () => {
    expect(advanceMapProgress(emptyProgress, "cestina", 0)).toEqual({
      ...emptyProgress,
      cestina: 1,
    });
  });

  it("neposune mapu při opakování ani pokusu přeskočit úkol", () => {
    const progress = { ...emptyProgress, cestina: 2 };
    expect(advanceMapProgress(progress, "cestina", 1)).toEqual(progress);
    expect(advanceMapProgress(progress, "cestina", 4)).toEqual(progress);
  });

  it("nepřekročí počet funkčních zastávek", () => {
    const logicProgress = { ...emptyProgress, logika: 6 };
    expect(advanceMapProgress(logicProgress, "logika", 6).logika).toBe(7);
    expect(advanceMapProgress({ ...logicProgress, logika: 7 }, "logika", 7).logika).toBe(7);
  });

  it("při načtení starší hry doplní chybějící postup na mapách", () => {
    const state = createInitialState({ name: "Sofie", grade: 2, color: "#14b8a6", avatar: "🦊", dailyGoal: 10, pin: "1234" });
    const oldState = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
    delete oldState.mapProgress;
    delete oldState.cityTrips;
    delete oldState.topicTrips;
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(oldState) });

    expect(loadGameState()?.mapProgress).toEqual(emptyProgress);
    expect(loadGameState()?.topicTrips).toEqual({});
  });
});
