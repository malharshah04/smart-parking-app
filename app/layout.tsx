import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import Top from "@/components/Top";
import "./globals.css";
export const metadata: Metadata = { title: "Park: find a free bay in Mumbai", description: "Drag your car into a free bay and keep it for the hours you need.", icons: { icon: "/icon.svg" } };
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body><Providers><Top />{children}</Providers></body></html>; }
