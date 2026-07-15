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

  it("má u všech výzev platnou odpověď mezi možnostmi", () => {
    for (const challenge of cityChallenges) {
      const labels = challenge.options.map((option) => option.label);
      const answers = Array.isArray(challenge.answer) ? challenge.answer : [challenge.answer];
      expect(challenge.options).toHaveLength(4);
      expect(answers.every((answer) => labels.includes(answer))).toBe(true);
    }
  });
});
