import { getApps, initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { collection, doc, getDoc, getFirestore, onSnapshot, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { getDatabase, onValue, ref } from "firebase/database";
import { REAL, hoursOf } from "./bays";
import type { Booking, Driver, Store } from "./types";

export const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID, databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

export function firebaseStore(): Store {
  const app = getApps()[0] ?? initializeApp(config), auth = getAuth(app), db = getFirestore(app);
  const holdRef = (b: Pick<Booking, "parkingId" | "slotId">, h: number) => doc(db, "holds", `${b.parkingId}_${b.slotId}_${h}`);
  return {
    demo: false,
    onDriver: (cb) => {
      let stop = () => {};
      const off = onAuthStateChanged(auth, (u) => { stop(); if (!u) return cb(null); stop = onSnapshot(doc(db, "users", u.uid), (s) => cb({ id: u.uid, name: s.data()?.name ?? u.displayName ?? "", email: u.email ?? "", plate: s.data()?.vehiclePlate ?? "" }), () => cb({ id: u.uid, name: u.displayName ?? "", email: u.email ?? "", plate: "" })); });
      return () => { stop(); off(); };
    },
    async signUp(v) {
      const { user } = await createUserWithEmailAndPassword(auth, v.email, v.password); await updateProfile(user, { displayName: v.name });
      await setDoc(doc(db, "users", user.uid), { name: v.name, email: v.email, vehiclePlate: v.plate, createdAt: serverTimestamp() });
    },
    async signIn(email, password) { await signInWithEmailAndPassword(auth, email, password); },
    async signOut() { await signOut(auth); },
    async saveDriver(d: Driver) { await setDoc(doc(db, "users", d.id), { name: d.name, email: d.email, vehiclePlate: d.plate }, { merge: true }); },
    watchHolds: (lot, hours, cb) => onSnapshot(query(collection(db, "holds"), where("parkingId", "==", lot), where("hour", "in", hours)), (s) => cb(new Set(s.docs.map((d) => d.data().slotId as string))), () => cb(new Set())),
    watchBookings: (user, cb) => onSnapshot(query(collection(db, "bookings"), where("userId", "==", user)), (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Booking).filter((b) => b.hour).sort((a, b) => b.hour - a.hour)), () => cb([])),
    // One small document per bay per hour. If any of them exists already, the whole booking fails, so a bay can't be sold twice.
    async book(b) {
      const at = doc(collection(db, "bookings")), holds = hoursOf(b.hour, b.duration).map((h) => ({ h, r: holdRef(b, h) }));
      await runTransaction(db, async (t) => {
        for (const x of await Promise.all(holds.map((x) => t.get(x.r)))) if (x.exists()) throw new Error("taken");
        t.set(at, { ...b, status: "active", createdAt: serverTimestamp() });
        for (const { h, r } of holds) t.set(r, { parkingId: b.parkingId, slotId: b.slotId, hour: h, userId: b.userId, bookingId: at.id });
      });
    },
    async finish(b, status) { const w = writeBatch(db); w.update(doc(db, "bookings", b.id), { status }); for (const h of hoursOf(b.hour, b.duration)) if ((await getDoc(holdRef(b, h))).exists()) w.delete(holdRef(b, h)); await w.commit(); },
    async arrive(b) { await updateDoc(doc(db, "bookings", b.id), { arrived: true }); },
    watchSensor: (cb) => config.databaseURL ? onValue(ref(getDatabase(app), `parking/${REAL.lot}/${REAL.bay}`), (s) => { const v = s.val(); cb(v ? { occupied: v.status === "OCCUPIED", distance: String(v.distance ?? "") } : null); }, () => cb(null)) : (cb(null), () => {}),
  };
}
