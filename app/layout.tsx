import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Dein 5-Schritte-Fahrplan",
  description: "Dein persönlicher Network-Fahrplan in 5 Schritten.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
