// Zentrale Typdefinition für Routen

export type Difficulty = "leicht" | "mittel" | "schwer";

export type RouteCategory = "Wandern" | "Radfahren" | "Laufen" | "Klettern";

export type Route = {
  id: number;
  name: string;
  distance: number;  // in Kilometern
  duration: number;  // in Minuten
  difficulty: Difficulty;
  category: RouteCategory;
  description: string;
  imageUrl?: string;
};
