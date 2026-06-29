"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import styles from "./Nav.module.css";

export default function Nav() {
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  function isActive(href: string) {
    return pathname === href ? "nav-link active" : "nav-link";
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <nav className="nav">
      <Link href="/" className="nav-logo">
        ♟<span>Chess</span>
      </Link>

      {user && (
        <div className="nav-links">
          <Link href="/lobby" className={isActive("/lobby")}>
            Lobby
          </Link>
        </div>
      )}

      <div className="nav-right">
        {isLoading ? (
          <span className={styles.skeleton} />
        ) : user ? (
          <>
            <span className="rating-badge">⚡ {user.rating}</span>
            <Link href={`/profile/${user.username}`} className="nav-link">
              {user.username}
            </Link>
            <button className="btn btn-ghost" onClick={handleLogout} style={{ padding: "6px 14px" }}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-ghost" style={{ padding: "6px 16px" }}>
              Sign in
            </Link>
            <Link href="/register" className="btn btn-primary" style={{ padding: "6px 16px" }}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
