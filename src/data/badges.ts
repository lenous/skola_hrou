import type { Badge } from "@/types/game";

export const badges: Badge[] = [
  { id: "first-adventure", name: "První výprava", description: "Dokončena první aktivita", icon: "🧭" },
  { id: "perfect-session", name: "Bez chybičky", description: "Celá série správně", icon: "🏆" },
  { id: "memory-master", name: "Mistr paměti", description: "Dokončeno pexeso", icon: "🧠" },
  { id: "fifty-questions", name: "Zvídavá hlava", description: "Vyřešeno 50 úloh", icon: "💡" },
  { id: "three-day-streak", name: "Vytrvalec", description: "Série tří dnů", icon: "🔥" },
  { id: "collector", name: "Sběratel", description: "Odemčeny tři odměny", icon: "🎒" },
];
