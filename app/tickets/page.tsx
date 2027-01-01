"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParking } from "@/components/Providers";
import { clock, rupees } from "@/lib/bays";
import type { Booking } from "@/lib/types";
const gone = (b: Booking, now: number) => b.status !== "active" || now >= b.hour + b.duration;
function left(b: Booking, now: number) { const m = Math.round((now < b.hour ? b.hour - now : b.hour + b.duration - now) * 60), t = m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; return now < b.hour ? `Starts in ${t}` : `${t} left`; }
export default function Tickets() {
  const { store, driver, ready, bookings } = useParking(), [now, setNow] = useState(0), [err, setErr] = useState("");
  useEffect(() => { const f = () => setNow(Date.now() / 36e5); f(); const t = setInterval(f, 15_000); return () => clearInterval(t); }, []);
  const live = bookings.filter((b) => !gone(b, now)), old = bookings.filter((b) => gone(b, now));
  if (!ready || !now) return <main className="tickets" />;
  return <main className="tickets"><h1>{live.length ? "Leave this on your dashboard" : "No tickets"}</h1>{err && <p className="err" role="alert">{err}</p>}
    {!live.length && <p className="lead">{driver ? "Your car isn't parked anywhere." : "Sign in to see your tickets."} <Link href={driver ? "/" : "/account"}>{driver ? "Find a bay" : "Sign in"}</Link></p>}
    <ul className="slips">{live.map((b) => <li key={b.id} className="slip"><p className="where">{b.parkingName.replace(/ Parking$/, "")}</p><p className="bayno">{b.slotId}</p><div className="bar" style={{ "--u": `${Math.max(0, Math.min(1, (now - b.hour) / b.duration)) * 100}%` } as React.CSSProperties}><i /></div><p className="left">{left(b, now)}</p>
      <dl><div><dt>From</dt><dd>{clock(b.hour)}</dd></div><div><dt>Until</dt><dd>{clock(b.hour + b.duration)}</dd></div><div><dt>Plate</dt><dd>{b.plate || "not given"}</dd></div><div><dt>Price</dt><dd>{rupees(b.cost)}</dd></div></dl>
      <button className="text" onClick={() => store?.finish(b, now < b.hour ? "cancelled" : "completed").catch(() => setErr("That didn't save. Try again."))}>{now < b.hour ? "Cancel" : "I'm leaving"}</button></li>)}</ul>
    {old.length > 0 && <><h2>Used tickets</h2><ul className="used">{old.map((b) => <li key={b.id}><b>{b.slotId}</b><span>{b.parkingName}</span><span>{clock(b.hour)}, {b.duration} h</span><span>{b.status === "cancelled" ? "Cancelled" : rupees(b.cost)}</span></li>)}</ul></>}</main>;
}
