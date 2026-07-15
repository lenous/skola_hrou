import { describe, expect, it } from "vitest";
import { forestChallenges, selectForestChallenges } from "@/data/forest-challenges";
import { islandChallenges, selectIslandChallenges } from "@/data/island-challenges";
import { workshopChallenges, selectWorkshopChallenges } from "@/data/workshop-challenges";
import { mixAdventureOptions } from "@/lib/adventure";
import type { AdventureChallenge } from "@/types/adventure";

type WorldContent = {
  name: string;
  challenges: AdventureChallenge[];
  topics: string[];
  select: (topic: string, trip: number, count?: number) => AdventureChallenge[];
};

const worlds: WorldContent[] = [
  {
    name: "Kouzelný les",
    challenges: forestChallenges,
    topics: ["i/y", "slabiky", "věta", "abeceda", "písmena", "souhlásky", "slova"],
    select: selectForestChallenges,
  },
  {
    name: "Ostrov čísel",
    challenges: islandChallenges,
    topics: ["sčítání", "odčítání", "porovnávání", "řady", "násobení", "dělení", "peníze"],
    select: selectIslandChallenges,
  },
  {
    name: "Dílna hlavolamů",
    challenges: workshopChallenges,
    topics: ["bludiště", "pexeso", "číselná řada", "odlišný obrázek", "přiřazování dvojic", "pořadí obrázků", "tajemný vynález"],
    select: selectWorkshopChallenges,
  },
];

describe.each(worlds)("obsah světa $name", ({ challenges, topics, select }) => {
  it("má 70 unikátních výzev a deset pro každé téma", () => {
    expect(challenges).toHaveLength(70);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(70);
    expect(new Set(challenges.map((challenge) => challenge.prompt)).size).toBe(70);

    for (const topic of topics) {
      expect(challenges.filter((challenge) => challenge.topic === topic)).toHaveLength(10);
    }
    expect(challenges.filter((challenge) => challenge.kind === "sequence").length).toBeGreaterThanOrEqual(7);
  });

  it("nabízí dva po sobě jdoucí výlety bez opakování", () => {
    for (const topic of topics) {
      const firstTrip = select(topic, 0);
      const secondTrip = select(topic, 1);
      expect(firstTrip).toHaveLength(5);
      expect(secondTrip).toHaveLength(5);
      expect(secondTrip.every((challenge) => !firstTrip.some((first) => first.id === challenge.id))).toBe(true);
    }
  });

  it("má čtyři unikátní možnosti a platnou odpověď", () => {
    for (const challenge of challenges) {
      const labels = challenge.options.map((option) => option.label);
      const answers = Array.isArray(challenge.answer) ? challenge.answer : [challenge.answer];
      expect(labels).toHaveLength(4);
      expect(new Set(labels).size).toBe(4);
      expect(answers.every((answer) => labels.includes(answer))).toBe(true);
    }
  });
});

describe("dobrodružné rozhraní", () => {
  it("míchá možnosti stabilně a žádnou neztratí", () => {
    const options = forestChallenges[0].options;
    const first = mixAdventureOptions(options, forestChallenges[0].id);
    const second = mixAdventureOptions(options, forestChallenges[0].id);
    expect(first).toEqual(second);
    expect(new Set(first.map((option) => option.label))).toEqual(new Set(options.map((option) => option.label)));
  });

  it("před paměťovou otázkou skutečně schová zadání", () => {
    const memoryChallenges = workshopChallenges.filter((challenge) => challenge.topic === "pexeso");
    expect(memoryChallenges).toHaveLength(10);
    expect(memoryChallenges.every((challenge) => Boolean(challenge.preview))).toBe(true);
  });
});
