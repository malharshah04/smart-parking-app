"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { config, firebaseStore } from "@/lib/firebase";
import { demoStore } from "@/lib/demo";
import { REAL, thisHour } from "@/lib/bays";
import type { Booking, Driver, Store } from "@/lib/types";

interface Value { store: Store | null; driver: Driver | null; ready: boolean; bookings: Booking[] }
const Ctx = createContext<Value>({ store: null, driver: null, ready: false, bookings: [] });
export const useParking = () => useContext(Ctx);

export default function Providers({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store | null>(null), [driver, setDriver] = useState<Driver | null>(null), [ready, setReady] = useState(false), [bookings, setBookings] = useState<Booking[]>([]);
  useEffect(() => { const s = config.apiKey && config.projectId ? firebaseStore() : demoStore; setStore(s); return s.onDriver((d) => { setDriver(d); setReady(true); }); }, []);
  const id = driver?.id;
  useEffect(() => { if (!store || !id) { setBookings([]); return; } return store.watchBookings(id, setBookings); }, [store, id]);
  // The bay with a sensor checks itself in and out: first a car arrives, then it leaves.
  useEffect(() => {
    const b = bookings.find((x) => x.status === "active" && x.parkingId === REAL.lot && x.slotId === REAL.bay && x.hour <= thisHour());
    if (!store || !b) return;
    return store.watchSensor((s) => { if (!s) return; if (s.occupied && !b.arrived) void store.arrive(b); if (!s.occupied && b.arrived) void store.finish(b, "completed"); });
  }, [store, bookings]);
  return <Ctx.Provider value={{ store, driver, ready, bookings }}>{children}</Ctx.Provider>;
}
