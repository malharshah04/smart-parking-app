export interface Lot { id: string; name: string; latitude: number; longitude: number; address: string; totalSlots: number; hourlyRate: number; amenities?: string[] }
export interface Driver { id: string; name: string; email: string; plate: string }
export interface Booking { id: string; userId: string; parkingId: string; parkingName: string; slotId: string; hour: number; duration: number; cost: number; plate: string; status: "active" | "completed" | "cancelled"; arrived?: boolean }
export interface Sensor { occupied: boolean; distance: string }
// What the app needs from a database. firebase.ts and demo.ts each provide one of these.
export interface Store {
  demo: boolean;
  onDriver(cb: (d: Driver | null) => void): () => void;
  signUp(v: { name: string; email: string; password: string; plate: string }): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  saveDriver(d: Driver): Promise<void>;
  watchHolds(lot: string, hours: number[], cb: (bays: Set<string>) => void): () => void;
  watchBookings(user: string, cb: (b: Booking[]) => void): () => void;
  book(b: Omit<Booking, "id" | "status">): Promise<void>;
  finish(b: Booking, status: "completed" | "cancelled"): Promise<void>;
  arrive(b: Booking): Promise<void>;
  watchSensor(cb: (s: Sensor | null) => void): () => void;
}
