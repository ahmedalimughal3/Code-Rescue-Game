export interface Scene {
  id: string;
  title: string;
  story: string;
  hazard: string; // emoji of the danger
  color: string;
}

export const SCENES: Scene[] = [
  { id: "fire", title: "Burning Tower", story: "Tower mein aag lag gayi hai. Lift ka control code se hi khulega.", hazard: "🔥", color: "#ff6b35" },
  { id: "flood", title: "Sinking Ship", story: "Jahaz doob raha hai. Lifeboat ka lock code maang raha hai.", hazard: "🌊", color: "#2e9cff" },
  { id: "bomb", title: "Time Bomb", story: "Lab mein bomb laga hai. Sahi program hi isay defuse karega.", hazard: "💣", color: "#ff3b6b" },
  { id: "space", title: "Oxygen Leak", story: "Space station se oxygen nikal rahi hai. Airlock reboot karo.", hazard: "☄️", color: "#9b7bff" },
  { id: "ice", title: "Frozen Cave", story: "Cave barf se band ho rahi hai. Drill robot ko program karo.", hazard: "❄️", color: "#7fe7ff" },
  { id: "virus", title: "Virus Outbreak", story: "Server room lock ho gaya hai aur virus phail raha hai.", hazard: "🦠", color: "#5cff8a" },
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
