"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Floor, { type Bay } from "@/components/Floor";
import { useParking } from "@/components/Providers";
import { bayName, clock, floors, freeCount, hoursOf, PER_FLOOR, REAL, rupees, sampleCar, thisHour } from "@/lib/bays";
import { LOTS } from "@/lib/places";
import type { Sensor } from "@/lib/types";
const CityMap = dynamic(() => import("@/components/CityMap"), { ssr: false });
const short = (n: string) => n.replace(/ Parking$/, "");

export default function Home() {
  const { store, driver } = useParking(), router = useRouter();
  const [now, setNow] = useState(0), [lotId, setLotId] = useState(REAL.lot), [find, setFind] = useState(""), [view, setView] = useState<"floor" | "map">("floor"), [floor, setFloor] = useState(0), [later, setLater] = useState(0), [long, setLong] = useState(2), [pick, setPick] = useState<string | null>(null), [held, setHeld] = useState(new Set<string>()), [sensor, setSensor] = useState<Sensor | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { setNow(thisHour()); const t = setInterval(() => setNow(thisHour()), 30_000); try { const p = JSON.parse(sessionStorage.getItem("parking.pick") ?? ""); sessionStorage.removeItem("parking.pick"); setLotId(p.lotId); setFloor(p.floor); setLater(p.later); setLong(p.long); setPick(p.pick); } catch {} return () => clearInterval(t); }, []);
  const lot = LOTS.find((l) => l.id === lotId)!, start = now + later, hours = useMemo(() => hoursOf(start, long), [start, long]);
  const counts = useMemo(() => Object.fromEntries(LOTS.map((l) => [l.id, now ? freeCount(l, hours) : 0])), [hours, now]);
  useEffect(() => { if (store && now) return store.watchHolds(lotId, hours, setHeld); }, [store, lotId, hours, now]);
  useEffect(() => { if (store && lotId === REAL.lot) return store.watchSensor(setSensor); setSensor(null); }, [store, lotId]);
  const bays = useMemo<Bay[]>(() => Array.from({ length: PER_FLOOR }, (_, i) => { const name = bayName(floor, i), real = lotId === REAL.lot && name === REAL.bay && sensor && !later; return { name, held: held.has(name), car: real ? (sensor.occupied ? 1 : 0) : now ? (hours.map((h) => sampleCar(lotId, name, h)).find(Boolean) ?? 0) : 0, sensor: real ? sensor.distance : undefined }; }), [floor, lotId, sensor, later, held, hours, now]);
  useEffect(() => { const b = bays.find((x) => x.name === pick); if (pick && (!b || b.car || b.held)) { setPick(null); if (b) setNote(`${pick} isn't free for all of that time. Pick another bay.`); } }, [bays]); // eslint-disable-line
  const list = useMemo(() => { const q = find.trim().toLowerCase(), far = (l: typeof lot) => (l.latitude - lot.latitude) ** 2 + (l.longitude - lot.longitude) ** 2; return LOTS.filter((l) => !q || `${l.name} ${l.address}`.toLowerCase().includes(q)).sort((a, b) => far(a) - far(b)); }, [find, lotId]); // eslint-disable-line
  const go = (id: string) => { setLotId(id); setFloor(0); setPick(null); setNote(""); setView("floor"); };
  async function book() {
    if (!store || !pick) return;
    if (!driver) { sessionStorage.setItem("parking.pick", JSON.stringify({ lotId, floor, later, long, pick })); router.push("/account"); return; }
    setBusy(true); setNote("");
    try { await store.book({ userId: driver.id, parkingId: lotId, parkingName: lot.name, slotId: pick, hour: start, duration: long, cost: long * lot.hourlyRate, plate: driver.plate }); router.push("/tickets"); }
    catch (e) { const m = String((e as Error).message); setNote(m.includes("taken") ? "Someone just took that bay. Try the next one." : m.includes("permission") ? "The database said no. Check that the rules from firestore.rules are published." : "That didn't save. Check your connection and try again."); setPick(null); setBusy(false); }
  }
  return (
    <main className="home">
      <aside><label className="search">Where are you going?<input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Bandra, Dadar, a mall" /></label>
        <ul className="signs">{list.map((l) => <li key={l.id}><button aria-pressed={l.id === lotId} onClick={() => go(l.id)}><span><b>{short(l.name)}</b>{l.address}</span><output className={counts[l.id] < 15 ? "low" : ""} aria-label={`${counts[l.id]} free`}>{String(counts[l.id]).padStart(3, "0")}</output></button></li>)}{!list.length && <li className="none">No car park with that name.</li>}</ul></aside>
      <section className="deck">
        <div className="title"><h1>{short(lot.name)}</h1><div className="tabs">{view === "floor" && floors(lot) > 1 && hoursOf(0, floors(lot)).map((f) => <button key={f} aria-pressed={f === floor} onClick={() => { setFloor(f); setPick(null); }} aria-label={`Floor ${f + 1}`}>{f + 1}</button>)}<button className="swap" onClick={() => setView(view === "map" ? "floor" : "map")}>{view === "map" ? "Floor" : "Map"}</button></div></div>
        <div className="stage">{view === "map" ? <CityMap counts={counts} lot={lotId} onLot={go} /> : <Floor bays={bays} pick={pick} onPick={(b) => { setPick(b); setNote(""); }} floor={floor} label={lot.name} />}</div>
        <div className="machine"><label>Arrive<select value={later} onChange={(e) => setLater(+e.target.value)}><option value={0}>Now</option>{now > 0 && hoursOf(1, 47).map((h) => <option key={h} value={h}>{clock(now + h)}</option>)}</select></label>
          <div className="stay"><span id="stay">Stay</span><div><button onClick={() => setLong(Math.max(1, long - 1))} disabled={long < 2} aria-label="One hour less">−</button><output aria-labelledby="stay">{long} h</output><button onClick={() => setLong(Math.min(12, long + 1))} disabled={long > 11} aria-label="One hour more">+</button></div></div>
          <p className="say" role="status">{note || (pick ? `Bay ${pick} until ${clock(start + long)}` : `${rupees(lot.hourlyRate)} an hour. ${lotId === REAL.lot && sensor && !later ? `Bay A1 is live: ${sensor.distance} to the nearest thing.` : "Sample bays."}`)}</p>
          <button className="take" disabled={!pick || busy} onClick={book}>{pick ? `Take ${pick}, ${rupees(long * lot.hourlyRate)}` : "Park first"}</button></div>
      </section>
    </main>);
}
