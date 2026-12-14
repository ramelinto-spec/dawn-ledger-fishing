// Dawn Ledger data: twelve species with their own silhouettes, three spots whose
// worth turns with the tide clock, baits that change what bites, and gear for the shop.
export const SPECIES = [
  { id: 'minnow',   name: 'Copper Minnow',   spot: 0, depth: 0.25, kg: [0.1, 0.4],  value: 3,   fight: 0.25, body: '#d98a4b', fin: '#a85a28', stripe: '#f4c48a', shape: 'slim' },
  { id: 'perch',    name: 'Reed Perch',      spot: 0, depth: 0.4,  kg: [0.4, 1.2],  value: 8,   fight: 0.4,  body: '#7fae4c', fin: '#4c7a2e', stripe: '#33511f', shape: 'deep' },
  { id: 'darter',   name: 'Glass Darter',    spot: 0, depth: 0.3,  kg: [0.2, 0.7],  value: 11,  fight: 0.55, body: '#9fd8e8', fin: '#4f9db8', stripe: '#e8fbff', shape: 'slim' },
  { id: 'frogfish', name: 'Lily Frogfish',   spot: 2, depth: 0.35, kg: [0.5, 1.6],  value: 14,  fight: 0.45, body: '#5d9e6e', fin: '#356b45', stripe: '#d8f0c0', shape: 'round' },
  { id: 'koi',      name: 'Mirror Koi',      spot: 2, depth: 0.5,  kg: [0.8, 2.6],  value: 22,  fight: 0.6,  body: '#f2e3c8', fin: '#e08a4c', stripe: '#d64533', shape: 'deep' },
  { id: 'pike',     name: 'Spear Pike',      spot: 2, depth: 0.45, kg: [1.2, 3.8],  value: 26,  fight: 0.8,  body: '#5e7d5a', fin: '#39513a', stripe: '#cfe3b0', shape: 'long' },
  { id: 'catfish',  name: 'Bell Catfish',    spot: 1, depth: 0.85, kg: [1.5, 5.0],  value: 30,  fight: 0.75, body: '#5a6b8a', fin: '#37455e', stripe: '#aebfd8', shape: 'long', whiskers: true },
  { id: 'eel',      name: 'Lantern Eel',     spot: 1, depth: 0.9,  kg: [0.9, 2.8],  value: 38,  fight: 0.9,  body: '#3c4a6b', fin: '#ffd76a', stripe: '#ffe9a3', shape: 'eel', glow: true },
  { id: 'sturgeon', name: 'Old Bell Sturgeon', spot: 1, depth: 0.95, kg: [4, 11],   value: 70,  fight: 1.15, body: '#7d8794', fin: '#4c545e', stripe: '#d8dee6', shape: 'long', armor: true },
  { id: 'trout',    name: 'Dawn Trout',      spot: 0, depth: 0.55, kg: [0.6, 2.0],  value: 18,  fight: 0.7,  body: '#c8a2b8', fin: '#8a5f7d', stripe: '#f4d8e8', shape: 'slim', spots: true },
  { id: 'sunfish',  name: 'Amber Sunfish',   spot: 2, depth: 0.3,  kg: [0.3, 0.9],  value: 9,   fight: 0.35, body: '#e8b34c', fin: '#b87a28', stripe: '#fff0c0', shape: 'round' },
  { id: 'leviathan',name: 'Glasswater Leviathan', spot: 1, depth: 1, kg: [8, 18], value: 150, fight: 1.4,  body: '#2e6b8a', fin: '#ffd76a', stripe: '#bfeaff', shape: 'long', glow: true, armor: true },
];

export const SPOTS = [
  { name: 'Reed Shallows', key: '1', note: 'perch & trout at first light', tint: '#2e7d8a', deep: 0.35 },
  { name: 'Sunken Bell Deep', key: '2', note: 'catfish, eel — and something old', tint: '#1d4e6e', deep: 0.95 },
  { name: 'Lily Mirror', key: '3', note: 'koi rise when the tide turns', tint: '#2e8a7d', deep: 0.55 },
];

export const BAITS = [
  { name: 'Worm', note: 'steady, honest bites', lure: 1, rare: 0 },
  { name: 'Glow Grub', note: 'deep fish come curious', lure: 1.25, rare: 0.12 },
  { name: 'Silver Spoon', note: 'predators cannot resist', lure: 1.45, rare: 0.2 },
];

export const GEAR = [
  { id: 'rod2', name: 'Split-Cane Rod', cost: 40, note: 'reel 25% faster, gentler tension' },
  { id: 'line2', name: 'Braided Line', cost: 55, note: 'the red zone shrinks; big fish hold' },
  { id: 'grub', name: 'Glow Grub tin', cost: 25, note: 'unlock bait [Q] for the deep' },
  { id: 'spoon', name: 'Silver Spoon', cost: 45, note: 'unlock bait [Q] for predators' },
  { id: 'lantern', name: 'Dawn Lantern', cost: 35, note: 'bites read clearer, window +40%' },
];

// The tide clock: each spot is best at a different hour, so where you cast is a decision.
export function spotBonus(spotIndex, hour) {
  const peak = [6.5, 12, 16.5][spotIndex];
  const d = Math.abs(hour - peak);
  return Math.max(0.55, 1.5 - d * 0.16);
}
export function tideLabel(hour) {
  if (hour < 8) return 'first light · shallows wake';
  if (hour < 11) return 'rising tide · fish move deep';
  if (hour < 14) return 'high sun · the bell deep stirs';
  if (hour < 17) return 'turning tide · lilies bloom';
  return 'last light · everything feeds';
}
