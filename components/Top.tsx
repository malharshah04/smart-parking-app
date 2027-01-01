"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useParking } from "./Providers";
export default function Top() {
  const { driver, bookings, store } = useParking(), at = usePathname(), live = bookings.filter((b) => b.status === "active").length;
  return <header className="top"><Link href="/" className="logo" aria-label="Park, home"><b>P</b>ark</Link>{store?.demo && <span className="demo">Demo, saved in this browser</span>}<nav><Link href="/tickets" aria-current={at === "/tickets" ? "page" : undefined}>Tickets{live ? ` (${live})` : ""}</Link><Link href="/account" aria-current={at === "/account" ? "page" : undefined}>{driver ? driver.name.split(" ")[0] || "Account" : "Sign in"}</Link></nav></header>;
}
