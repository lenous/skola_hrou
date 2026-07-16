import { describe, expect, it } from "vitest";
import { earnedStars, pickSession, updateHistory } from "./game";
import type { Question } from "@/types/game";

const questions: Question[] = Array.from({ length: 6 }, (_, index) => ({
  id: `forest-${index}`,
  world: "forest",
  prompt: "Otázka",
  answers: ["A", "B", "C"],
  correct: 0,
  explanation: "Vysvětlení",
  visual: { kind: "emoji", items: ["🌳"] },
}));

describe("herní výprava", () => {
  it("vybere tři různé otázky mimo nedávnou historii", () => {
    const session = pickSession(questions, "forest", ["forest-0", "forest-1"], () => 0.5);
    expect(session).toHaveLength(3);
    expect(new Set(session.map(({ id }) => id)).size).toBe(3);
    expect(session.map(({ id }) => id)).not.toContain("forest-0");
  });

  it("uchová nejvýše dvanáct naposledy hraných otázek", () => {
    const old = Array.from({ length: 12 }, (_, index) => `old-${index}`);
    expect(updateHistory(old, ["new-1", "new-2"])).toEqual([...old.slice(2), "new-1", "new-2"]);
  });

  it("dítě vždy získá alespoň jednu hvězdu", () => {
    expect(earnedStars(0)).toBe(1);
    expect(earnedStars(3)).toBe(3);
  });
});
