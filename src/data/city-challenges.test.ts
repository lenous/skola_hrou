import { describe, expect, it } from "vitest";
import { cityChallenges, selectCityChallenges } from "@/data/city-challenges";

const topics = ["zvířata", "rostliny", "roční období", "tělo", "kalendář", "počasí", "bezpečnost"];

describe("mise Města poznání", () => {
  it("má deset unikátních výzev pro každé téma", () => {
    expect(cityChallenges).toHaveLength(70);
    expect(new Set(cityChallenges.map((challenge) => challenge.id)).size).toBe(70);
    expect(new Set(cityChallenges.map((challenge) => challenge.prompt)).size).toBe(70);

    for (const topic of topics) {
      expect(cityChallenges.filter((challenge) => challenge.topic === topic)).toHaveLength(10);
    }
  });

  it("v každé části města nabízí i skládání pořadí", () => {
    for (const topic of topics) {
      expect(cityChallenges.some((challenge) => challenge.topic === topic && challenge.kind === "sequence")).toBe(true);
    }
  });

  it("při další jízdě nabídne jinou pětici bez opakování", () => {
    for (const topic of topics) {
      const firstTrip = selectCityChallenges(topic, 0);
      const secondTrip = selectCityChallenges(topic, 1);
      expect(firstTrip).toHaveLength(5);
      expect(secondTrip).toHaveLength(5);
      expect(secondTrip.every((challenge) => !firstTrip.some((first) => first.id === challenge.id))).toBe(true);
    }
  });

  it("první zvířecí výprava používá jen lehké volby s nejvýše třemi možnostmi", () => {
    const firstTrip = selectCityChallenges("zvířata", 0);
    expect(firstTrip).toHaveLength(5);
    expect(firstTrip.every((challenge) => challenge.difficulty === 1)).toBe(true);
    expect(firstTrip.every((challenge) => challenge.kind === "choice")).toBe(true);
    expect(firstTrip.every((challenge) => challenge.options.length <= 3)).toBe(true);
  });

  it("umí omezit výběr na zvolenou obtížnost", () => {
    for (const topic of topics) {
      const easyChallenges = selectCityChallenges(topic, 0, 10, 1);
      expect(easyChallenges.length).toBeGreaterThan(0);
      expect(easyChallenges.every((challenge) => challenge.difficulty === 1)).toBe(true);
    }
  });

  it("dvě krátké lehké jízdy po sobě neopakují otázku", () => {
    for (const topic of topics) {
      const firstTrip = selectCityChallenges(topic, 0, 3, 1);
      const secondTrip = selectCityChallenges(topic, 1, 3, 1);
      expect(secondTrip.length).toBeGreaterThan(0);
      expect(secondTrip.every((challenge) => !firstTrip.some((first) => first.id === challenge.id))).toBe(true);
    }
  });

  it("má u všech výzev platnou odpověď mezi možnostmi", () => {
    for (const challenge of cityChallenges) {
      const labels = challenge.options.map((option) => option.label);
      const answers = Array.isArray(challenge.answer) ? challenge.answer : [challenge.answer];
      expect(challenge.options.length).toBeGreaterThanOrEqual(2);
      expect(challenge.options.length).toBeLessThanOrEqual(4);
      expect(new Set(labels).size).toBe(labels.length);
      expect(answers.every((answer) => labels.includes(answer))).toBe(true);
    }
  });
});
