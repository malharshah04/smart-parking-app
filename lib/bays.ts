import type { Lot } from "./types";
export const PER_FLOOR = 24;
export const REAL = { lot: "p022", bay: "A1" }; // the one bay with an ESP32 sensor
export const floors = (lot: Lot) => Math.max(1, Math.min(4, Math.round(lot.totalSlots / 90)));
export const bayName = (floor: number, i: number) => `${"ABCDEFGH"[floor * 2 + (i >= 12 ? 1 : 0)]}${(i % 12) + 1}`;
export const thisHour = () => Math.floor(Date.now() / 36e5);
export const clock = (hour: number) => new Date(hour * 36e5).toLocaleString("en-IN", { weekday: "short", hour: "numeric", minute: "2-digit" });
export const hoursOf = (start: number, n: number) => Array.from({ length: n }, (_, i) => start + i);
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Every bay without a sensor is sample data. The same lot, bay and time always give the same answer, for everyone.
const noise = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export function sampleCar(lot: string, bay: string, hour: number): number {
  const busy = 0.35 + 0.35 * noise(lot) + 0.12 * Math.sin(((new Date(hour * 36e5).getHours() - 8) / 24) * 2 * Math.PI);
  const r = noise(`${lot}${bay}${Math.floor(hour / 4)}`); // a car stays about four hours
  return r < busy ? 1 + Math.floor(noise(`paint ${Math.floor(hour / 4)} ${bay} ${lot}`) * 6) : 0;
}
export const freeCount = (lot: Lot, hours: number[]) => { let n = 0; for (let f = 0; f < floors(lot); f++) for (let i = 0; i < PER_FLOOR; i++) if (!hours.some((h) => sampleCar(lot.id, bayName(f, i), h))) n++; return n; };
