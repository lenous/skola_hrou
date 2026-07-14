import { describe, expect, it } from "vitest";
import { questions } from "@/data/questions";
import { calculateRewards, createInitialState, evaluateAnswer, selectQuestions, updateStreak } from "@/lib/game";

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
  it("začíná bez odznaků a bez posledního předmětu", () => {
    const state = createInitialState({ name: "Sofie", grade: 2, color: "#14b8a6", avatar: "🦊", dailyGoal: 10, pin: "1234" });
    expect(state.badges).toEqual([]);
    expect(state.lastSubject).toBeNull();
  });
});
