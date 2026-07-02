"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "./login.module.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(username, password);
      router.push("/lobby");
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-center">
      <div className={`card ${styles.authCard}`}>
        <div className={styles.header}>
          <h2>Sign in to Chess</h2>
          <p>Welcome back! Enter your details.</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="field">
            <label className="label">Username</label>
            <input
              type="text"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. magnus"
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ marginTop: 8 }}
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className={styles.footer}>
          Don&apos;t have an account? <Link href="/register">Register here</Link>
        </div>
      </div>
    </main>
  );
}
