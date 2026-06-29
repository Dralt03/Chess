import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Chess — Play & Watch Live Games",
  description:
    "Sign in to play real-time chess, track your rating, and watch live games.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="page-shell">
            <Nav />
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
