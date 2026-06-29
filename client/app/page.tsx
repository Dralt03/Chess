"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./page.module.css";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Redirect logged-in users straight to the lobby
  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/lobby");
    }
  }, [user, isLoading, router]);

  if (isLoading) return null;

  return (
    <main className={styles.hero}>
      <div className={styles.glow} />

      <div className={styles.content}>
        <div className={styles.badge}>♟ Real-time Chess</div>

        <h1 className={styles.title}>
          Play Chess.<br />
          <span className={styles.accent}>Track your rating.</span>
        </h1>

        <p className={styles.subtitle}>
          Sign in, join the queue, and play live games against other players.
          Spectate any ongoing match — no account required.
        </p>

        <div className={styles.actions}>
          <Link href="/register" className="btn btn-primary" style={{ fontSize: 15, padding: "12px 28px" }}>
            Get started — it&apos;s free
          </Link>
          <Link href="/login" className="btn btn-ghost" style={{ fontSize: 15, padding: "12px 28px" }}>
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
