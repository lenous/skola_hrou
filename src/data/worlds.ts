import type { World } from "@/types/game";

export const worlds: World[] = [
  {
    id: "forest",
    name: "Kouzelný les",
    kicker: "Slovní výprava",
    description: "Hrajeme si se slovy",
    color: "#dff5c5",
    dark: "#26734d",
    icon: "🦊",
  },
  {
    id: "island",
    name: "Ostrov čísel",
    kicker: "Pirátská výprava",
    description: "Počítáme s pokladem",
    color: "#d8f3ff",
    dark: "#176b8a",
    icon: "⛵",
  },
  {
    id: "city",
    name: "Město poznání",
    kicker: "Objevitelská výprava",
    description: "Poznáváme svět kolem nás",
    color: "#eee3ff",
    dark: "#6445a7",
    icon: "🚌",
  },
  {
    id: "workshop",
    name: "Dílna hlavolamů",
    kicker: "Robotí výprava",
    description: "Trénujeme chytrou hlavu",
    color: "#ffe5d7",
    dark: "#9b492e",
    icon: "🤖",
  },
];
