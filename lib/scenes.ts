export interface Scene {
  id: string;
  title: string;
  story: string;
  hazard: string; // emoji of the danger
  color: string;
}

export const SCENES: Scene[] = [
  { id: "fire", title: "Burning Tower", story: "A fire has engulfed the tower. The lift controls will open only with the correct code.", hazard: "🔥", color: "#ff6b35" },
  { id: "flood", title: "Sinking Ship", story: "The ship is sinking. The lifeboat lock requires a code.", hazard: "🌊", color: "#2e9cff" },
  { id: "bomb", title: "Time Bomb", story: "A bomb is in the lab. Only the right program can defuse it.", hazard: "💣", color: "#ff3b6b" },
  { id: "space", title: "Oxygen Leak", story: "Oxygen is leaking from the space station. Reboot the airlock.", hazard: "☄️", color: "#9b7bff" },
  { id: "ice", title: "Frozen Cave", story: "The cave is closing with ice. Program the drill robot.", hazard: "❄️", color: "#7fe7ff" },
  { id: "virus", title: "Virus Outbreak", story: "The server room is locked and a virus is spreading.", hazard: "🦠", color: "#5cff8a" },
];

export const CHARACTERS = [
  { name: "Zara", avatar: "👩‍🔬" },
  { name: "Bilal", avatar: "👨‍🚒" },
  { name: "Sana", avatar: "👩‍🚀" },
  { name: "Hamza", avatar: "🧑‍💻" },
  { name: "Ayaan", avatar: "👷" },
  { name: "Robo", avatar: "🤖" },
  { name: "Mishi", avatar: "🐱" },
  { name: "Rocky", avatar: "🐶" },
];

export type Character = (typeof CHARACTERS)[number];

export function randomSetup(previousSceneId?: string) {
  const scenes = SCENES.filter((s) => s.id !== previousSceneId);
  const scene = scenes[Math.floor(Math.random() * scenes.length)];
  const first = Math.floor(Math.random() * CHARACTERS.length);
  const offset = 1 + Math.floor(Math.random() * (CHARACTERS.length - 1));
  return { sceneId: scene.id, characters: [CHARACTERS[first], CHARACTERS[(first + offset) % CHARACTERS.length]] };
}
