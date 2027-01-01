import type { Booking, Driver, Store } from "./types";
// Used when .env.local is empty: everything stays in this browser.
const read = <T,>(k: string, or: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T; } catch { return or; } };
const bus = new EventTarget();
const write = (k: string, v: unknown) => { localStorage.setItem(k, JSON.stringify(v)); bus.dispatchEvent(new Event("change")); };
const watch = (f: () => void) => { f(); bus.addEventListener("change", f); addEventListener("storage", f); return () => { bus.removeEventListener("change", f); removeEventListener("storage", f); }; };
const all = () => read<Booking[]>("parking.bookings", []);
const change = (id: string, v: Partial<Booking>) => write("parking.bookings", all().map((b) => (b.id === id ? { ...b, ...v } : b)));
const crosses = (b: Booking, hours: number[]) => b.status === "active" && hours.some((h) => h >= b.hour && h < b.hour + b.duration);
export const demoStore: Store = {
  demo: true,
  onDriver: (cb) => watch(() => cb(read<Driver | null>("parking.driver", null))),
  async signUp(v) { write("parking.driver", { id: "demo", name: v.name, email: v.email, plate: v.plate }); },
  async signIn(email) { write("parking.driver", { id: "demo", name: email.split("@")[0], email, plate: "" }); },
  async signOut() { write("parking.driver", null); },
  async saveDriver(d) { write("parking.driver", d); },
  watchHolds: (lot, hours, cb) => watch(() => cb(new Set(all().filter((b) => b.parkingId === lot && crosses(b, hours)).map((b) => b.slotId)))),
  watchBookings: (_u, cb) => watch(() => cb(all())),
  async book(b) {
    if (all().some((x) => x.parkingId === b.parkingId && x.slotId === b.slotId && crosses(x, Array.from({ length: b.duration }, (_, i) => b.hour + i)))) throw new Error("taken");
    write("parking.bookings", [{ ...b, id: crypto.randomUUID(), status: "active" }, ...all()]);
  },
  async finish(b, status) { change(b.id, { status }); },
  async arrive(b) { change(b.id, { arrived: true }); },
  watchSensor(cb) { cb(null); return () => {}; },
};
