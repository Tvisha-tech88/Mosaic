import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Mosaic", description: "Visual reasoning for complex decisions" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
