"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useParking } from "@/components/Providers";
import Car from "@/components/Car";
const why = (m: string) => m.includes("email-already") ? "That email already has an account. Sign in instead." : /invalid-credential|wrong-password|user-not-found/.test(m) ? "That email and password don't match." : m.includes("weak-password") ? "Use at least 8 characters." : m.includes("too-many") ? "Too many tries. Wait a few minutes." : "That didn't work. Check your connection and try again.";
export default function Account() {
  const { store, driver, ready } = useParking(), router = useRouter(), [fresh, setFresh] = useState(true), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [plate, setPlate] = useState("");
  useEffect(() => { if (driver) setPlate(driver.plate); }, [driver]);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!store) return; const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim(); setErr(""); setBusy(true);
    try {
      if (driver) { await store.saveDriver({ ...driver, name: v("name"), plate }); setErr("Saved."); }
      else { if (fresh) await store.signUp({ name: v("name"), email: v("email"), password: String(f.get("password") ?? ""), plate }); else await store.signIn(v("email"), String(f.get("password") ?? "")); router.push(sessionStorage.getItem("parking.pick") ? "/" : "/tickets"); }
    } catch (x) { setErr(why(String((x as Error).message))); } setBusy(false);
  }
  const more = driver || fresh;
  return <main className="account"><div className="plate" aria-hidden="true"><svg viewBox="-60 -90 120 180"><Car paint={1} /></svg><p>{plate || "MH 01 AB 1234"}</p></div>
    {ready && <form onSubmit={send} key={driver?.id ?? String(fresh)}><h1>{driver ? "Your car" : fresh ? "Who's parking?" : "Welcome back"}</h1>
      {more && <label>Name<input name="name" required maxLength={60} autoComplete="name" defaultValue={driver?.name} /></label>}{!driver && <label>Email<input name="email" type="email" required autoComplete="email" /></label>}
      {!driver && !store?.demo && <label>Password<input name="password" type="password" required minLength={8} autoComplete={fresh ? "new-password" : "current-password"} /></label>}
      {more && <label>Number plate<input name="plate" required maxLength={14} pattern="[A-Z0-9 ]{4,14}" title="Letters, numbers and spaces" value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} /></label>}
      <p className="err" role="status">{err}</p><button className="take" disabled={busy}>{driver ? "Save" : fresh ? "Start parking" : "Sign in"}</button>
      {driver ? <button type="button" className="text" onClick={() => store?.signOut()}>Sign out</button> : !store?.demo && <button type="button" className="text" onClick={() => { setFresh(!fresh); setErr(""); }}>{fresh ? "I have an account" : "Make an account"}</button>}</form>}</main>;
}
