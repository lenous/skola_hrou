import { describe, expect, it } from "vitest";
import { forestChallenges, selectForestChallenges } from "@/data/forest-challenges";
import { islandChallenges, selectIslandChallenges } from "@/data/island-challenges";
import { workshopChallenges, selectWorkshopChallenges } from "@/data/workshop-challenges";
import { completedChallengesLabel, getAdventureSettings, getDisplayedAdventureOptions, mixAdventureOptions } from "@/lib/adventure";
import type { AdventureChallenge, AdventureDifficulty } from "@/types/adventure";

type WorldContent = {
  name: string;
  challenges: AdventureChallenge[];
  topics: string[];
  select: (topic: string, trip: number, count?: number, maxDifficulty?: AdventureDifficulty) => AdventureChallenge[];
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

  it("má označenou obtížnost a umí vybrat jen lehké úlohy", () => {
    expect(challenges.every((challenge) => [1, 2, 3].includes(challenge.difficulty))).toBe(true);

    for (const topic of topics) {
      const easyChallenges = select(topic, 0, 10, 1);
      expect(easyChallenges.length).toBeGreaterThan(0);
      expect(easyChallenges.every((challenge) => challenge.difficulty === 1)).toBe(true);
    }
  });

  it("má dvě až čtyři unikátní možnosti a platnou odpověď", () => {
    for (const challenge of challenges) {
      const labels = challenge.options.map((option) => option.label);
      const answers = Array.isArray(challenge.answer) ? challenge.answer : [challenge.answer];
      expect(labels.length).toBeGreaterThanOrEqual(2);
      expect(labels.length).toBeLessThanOrEqual(4);
      expect(new Set(labels).size).toBe(labels.length);
      expect(answers.every((answer) => labels.includes(answer))).toBe(true);
    }
  });
});

describe("první jednoduchá výprava", () => {
  const firstTopics = [
    { select: selectForestChallenges, topic: "i/y" },
    { select: selectIslandChallenges, topic: "sčítání" },
    { select: selectWorkshopChallenges, topic: "bludiště" },
  ];

  it.each(firstTopics)("začíná v tématu $topic lehkým výběrem bez řazení", ({ select, topic }) => {
    const firstTrip = select(topic, 0);
    expect(firstTrip).toHaveLength(5);
    expect(firstTrip.every((challenge) => challenge.difficulty === 1)).toBe(true);
    expect(firstTrip.every((challenge) => challenge.kind === "choice")).toBe(true);
    expect(firstTrip.every((challenge) => getDisplayedAdventureOptions(challenge).length <= 3)).toBe(true);
  });
});

describe("dobrodružné rozhraní", () => {
  it("začíná krátce a obtížnost zvyšuje až po zvládnutí učiva", () => {
    expect(getAdventureSettings(3, 0, 0)).toEqual({ count: 3, maxDifficulty: 1 });
    expect(getAdventureSettings(3, 20, 18)).toEqual({ count: 4, maxDifficulty: 2 });
    expect(getAdventureSettings(5, 30, 27)).toEqual({ count: 5, maxDifficulty: 3 });
    expect(getAdventureSettings(5, 30, 18)).toEqual({ count: 3, maxDifficulty: 1 });
  });

  it("správně pojmenuje dokončené krátké výpravy", () => {
    expect(completedChallengesLabel(1)).toBe("Dokončena 1 výzva");
    expect(completedChallengesLabel(3)).toBe("Dokončeny 3 výzvy");
    expect(completedChallengesLabel(5)).toBe("Dokončeno 5 výzev");
  });

  it("míchá možnosti stabilně a žádnou neztratí", () => {
    const options = forestChallenges[0].options;
    const first = mixAdventureOptions(options, forestChallenges[0].id);
    const second = mixAdventureOptions(options, forestChallenges[0].id);
    expect(first).toEqual(second);
    expect(new Set(first.map((option) => option.label))).toEqual(new Set(options.map((option) => option.label)));
  });

  it("v lehké hře ukáže nejvýše tři možnosti a vždy zachová odpověď", () => {
    for (const { challenges } of worlds) {
      for (const challenge of challenges.filter((item) => item.difficulty === 1 && item.kind === "choice")) {
        const displayed = getDisplayedAdventureOptions(challenge);
        expect(displayed.length).toBeLessThanOrEqual(3);
        expect(displayed.some((option) => option.label === challenge.answer)).toBe(true);
      }
    }
  });

  it("dvě krátké lehké výpravy po sobě neopakují otázku", () => {
    const shortTrips = [
      { select: selectForestChallenges, topic: "i/y" },
      { select: selectIslandChallenges, topic: "sčítání" },
      { select: selectWorkshopChallenges, topic: "bludiště" },
    ];
    for (const { select, topic } of shortTrips) {
      const firstTrip = select(topic, 0, 3, 1);
      const secondTrip = select(topic, 1, 3, 1);
      expect(secondTrip).toHaveLength(3);
      expect(secondTrip.every((challenge) => !firstTrip.some((first) => first.id === challenge.id))).toBe(true);
    }
  });

  it("před paměťovou otázkou skutečně schová zadání", () => {
    const memoryChallenges = workshopChallenges.filter((challenge) => challenge.topic === "pexeso");
    expect(memoryChallenges).toHaveLength(10);
    expect(memoryChallenges.every((challenge) => Boolean(challenge.preview))).toBe(true);
  });
});
