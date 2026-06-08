import express, { Request, Response } from "express";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import cors from 'cors';
import { Route, Difficulty, RouteCategory } from "./types";

const app = express();
const PORT = 3010;

// __dirname für ES-Module simulieren
const _dir = dirname(fileURLToPath(import.meta.url));

// Middleware, um JSON im Request-Body zu parsen
app.use(express.json());

// CORS middleware aktivieren
app.use(cors());

// Statische Dateien aus dem public/ Ordner ausliefern
app.use(express.static(join(_dir, "..", "public")));

// In-Memory-Array mit Beispieldaten
const routes: Route[] = [
  { id: 1, name: "Waldweg Runde", distance: 5.2, duration: 75, difficulty: "leicht", category: "Wandern", description: "Schöne Runde durch den Wald mit flachen Wegen." },
  { id: 2, name: "Bergauf Challenge", distance: 8.7, duration: 120, difficulty: "schwer", category: "Wandern", description: "Anspruchsvolle Tour mit steilen Anstiegen." },
  { id: 3, name: "Flussufer Weg", distance: 3.5, duration: 50, difficulty: "leicht", category: "Laufen", description: "Entspannter Spaziergang entlang des Flusses." },
];

// Ein einfacher Test-Endpunkt
app.get("/api/hello", (_req: Request, res: Response) => {
  res.json({ message: "Hello, Full Stack!" });
});

// GET /api/routes — gibt die gesamte Liste zurück
app.get("/api/routes", (_req: Request, res: Response) => {
  // Array Destructuring: erstes Element und Rest trennen
  const [ersteRoute, ...alleAnderenRouten] = routes;
  
  // Beispiel für Default-Werte bei Destructuring
  const { name, distance = 0, duration = 0 } = ersteRoute || {};
  
  console.log(`Erste Route: ${name}, Distanz: ${distance}km, Dauer: ${duration}min`);
  console.log(`Anzahl weitere Routen: ${alleAnderenRouten.length}`);
  
  res.json(routes);
});

// GET /api/routes/:id — gibt eine einzelne Route anhand der ID zurück
app.get("/api/routes/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  
  // 400: Ungültige ID
  if (isNaN(id)) {
    res.status(400).json({ error: "Ungültige ID: muss eine Zahl sein" });
    return;
  }
  
  const route = routes.find((r) => r.id === id);
  
  // 404: Nicht gefunden
  if (!route) {
    res.status(404).json({ error: "Route nicht gefunden" });
    return;
  }
  
  res.json(route);
});

// Nächste verfügbare ID für neue Routen
let nextId = 4;

// POST /api/routes — fügt eine neue Route hinzu
app.post("/api/routes", (req: Request, res: Response) => {
  const { name, distance, duration, difficulty, category, description, imageUrl } = req.body;
  
  // 400: Pflichtfeld fehlt
  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "name ist erforderlich und muss ein String sein" });
    return;
  }
  if (distance === undefined || typeof distance !== "number") {
    res.status(400).json({ error: "distance ist erforderlich und muss eine Zahl sein" });
    return;
  }
  if (duration === undefined || typeof duration !== "number") {
    res.status(400).json({ error: "duration ist erforderlich und muss eine Zahl sein" });
    return;
  }
  if (!difficulty || !["leicht", "mittel", "schwer"].includes(difficulty)) {
    res.status(400).json({ error: "difficulty muss 'leicht', 'mittel' oder 'schwer' sein" });
    return;
  }
  if (!category || !["Wandern", "Radfahren", "Laufen", "Klettern"].includes(category)) {
    res.status(400).json({ error: "category muss 'Wandern', 'Radfahren', 'Laufen' oder 'Klettern' sein" });
    return;
  }
  
  const newRoute: Route = {
    id: nextId++,
    name,
    distance,
    duration,
    difficulty: difficulty as Difficulty,
    category: category as RouteCategory,
    description: description || "",
    imageUrl,
  };
  routes.push(newRoute);
  res.status(201).json(newRoute);
});

// PUT /api/routes/:id — aktualisiert eine bestehende Route
app.put("/api/routes/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  
  // 400: Ungültige ID
  if (isNaN(id)) {
    res.status(400).json({ error: "Ungültige ID: muss eine Zahl sein" });
    return;
  }
  
  const existingRoute = routes.find((r) => r.id === id);
  
  // 404: Nicht gefunden
  if (!existingRoute) {
    res.status(404).json({ error: "Route nicht gefunden" });
    return;
  }
  
  const { name, distance, duration, difficulty, category, description, imageUrl } = req.body;
  
  // 400: Ungültige Daten
  if (name !== undefined && typeof name !== "string") {
    res.status(400).json({ error: "name muss ein String sein" });
    return;
  }
  if (distance !== undefined && typeof distance !== "number") {
    res.status(400).json({ error: "distance muss eine Zahl sein" });
    return;
  }
  if (duration !== undefined && typeof duration !== "number") {
    res.status(400).json({ error: "duration muss eine Zahl sein" });
    return;
  }
  if (difficulty !== undefined && !["leicht", "mittel", "schwer"].includes(difficulty)) {
    res.status(400).json({ error: "difficulty muss 'leicht', 'mittel' oder 'schwer' sein" });
    return;
  }
  if (category !== undefined && !["Wandern", "Radfahren", "Laufen", "Klettern"].includes(category)) {
    res.status(400).json({ error: "category muss 'Wandern', 'Radfahren', 'Laufen' oder 'Klettern' sein" });
    return;
  }
  
  // Nur undefinierte Werte nicht überschreiben (fix für undefined overwrites)
  if (name !== undefined) existingRoute.name = name;
  if (distance !== undefined) existingRoute.distance = distance;
  if (duration !== undefined) existingRoute.duration = duration;
  if (difficulty !== undefined) existingRoute.difficulty = difficulty as Difficulty;
  if (category !== undefined) existingRoute.category = category as RouteCategory;
  if (description !== undefined) existingRoute.description = description;
  if (imageUrl !== undefined) existingRoute.imageUrl = imageUrl;
  
  res.json(existingRoute);
});

// DELETE /api/routes/:id — löscht eine Route
app.delete("/api/routes/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  
  // 400: Ungültige ID
  if (isNaN(id)) {
    res.status(400).json({ error: "Ungültige ID: muss eine Zahl sein" });
    return;
  }
  
  const index = routes.findIndex((r) => r.id === id);
  
  // 404: Nicht gefunden
  if (index === -1) {
    res.status(404).json({ error: "Route nicht gefunden" });
    return;
  }
  
  routes.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
