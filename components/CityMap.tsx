"use client";
import { useEffect, useRef } from "react";
import type { Map as LMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { LOTS } from "@/lib/places";

export default function CityMap({ counts, lot, onLot }: { counts: Record<string, number>; lot: string; onLot: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<LMap>(undefined), pins = useRef<Record<string, Marker>>({}), pick = useRef(onLot); pick.current = onLot;
  useEffect(() => {
    let gone = false;
    void import("leaflet").then((L) => {
      if (gone || !box.current) return; const now = LOTS.find((l) => l.id === lot)!;
      const m = (map.current = L.map(box.current, { zoomControl: false }).setView([now.latitude, now.longitude], 13)); L.control.zoom({ position: "topright" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a>" }).addTo(m);
      for (const l of LOTS) pins.current[l.id] = L.marker([l.latitude, l.longitude], { title: l.name, alt: `${l.name}, ${counts[l.id]} free`, icon: L.divIcon({ className: `pin${l.id === lot ? " on" : ""}`, html: String(counts[l.id]), iconSize: [42, 34] }) }).on("click", () => pick.current(l.id)).addTo(m);
    });
    return () => { gone = true; map.current?.remove(); map.current = undefined; pins.current = {}; };
  }, [counts]); // eslint-disable-line
  return <div ref={box} className="citymap" />;
}
