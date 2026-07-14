import type { Reward } from "@/types/game";

export const rewards: Reward[] = [
  { id: "cap", name: "Tyrkysová čepice", description: "Čepice pro chytré výpravy", icon: "🧢", cost: 30, type: "doplněk" },
  { id: "glasses", name: "Hvězdné brýle", description: "Na svět plný nápadů", icon: "😎", cost: 45, type: "doplněk" },
  { id: "backpack", name: "Výletní batoh", description: "Na všechny školní poklady", icon: "🎒", cost: 60, type: "doplněk" },
  { id: "crown", name: "Koruna vědění", description: "Pro opravdové mistry", icon: "👑", cost: 90, type: "doplněk" },
  { id: "wand", name: "Kouzelná hůlka", description: "Promění chyby v nové objevy", icon: "🪄", cost: 110, type: "doplněk" },
  { id: "rainbow", name: "Duhový svět", description: "Barevné pozadí profilu", icon: "🌈", cost: 140, type: "pozadí" },
];
