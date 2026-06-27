import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../db/index.js";
import { users, refreshTokens } from "../db/schema.js";
import { eq } from "drizzle-orm";
import type { TokenPayload } from "../types/index.js";

const router = Router();

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_DAYS = 30;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function signAccessToken(payload: TokenPayload) {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: ACCESS_TOKEN_TTL });
}

function signRefreshToken(payload: TokenPayload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d`,
  });
}

function refreshTokenExpiry() {
  const d = new Date();
  d.setDate(d.getDate() + REFRESH_TOKEN_TTL_DAYS);
  return d.toISOString();
}

// ─── POST /api/auth/register ──────────────────────────────────────────────────

const registerSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/, "Username may only contain letters, numbers, and underscores"),
  email: z.string().email(),
  password: z.string().min(8),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten().fieldErrors });
    return;
  }

  const { username, email, password } = parsed.data;

  // Check for duplicates
  const existing = db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .get();

  if (existing) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const existingEmail = db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .get();

  if (existingEmail) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const id = uuidv4();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  db.insert(users).values({ id, username, email, passwordHash }).run();

  const payload: TokenPayload = { sub: id, username };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  db.insert(refreshTokens)
    .values({ userId: id, token: refreshToken, expiresAt: refreshTokenExpiry() })
    .run();

  res.status(201).json({
    accessToken,
    refreshToken,
    user: { id, username, rating: 1200 },
  });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { username, password } = parsed.data;

  const user = db.select().from(users).where(eq(users.username, username)).get();
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const payload: TokenPayload = { sub: user.id, username: user.username };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  db.insert(refreshTokens)
    .values({ userId: user.id, token: refreshToken, expiresAt: refreshTokenExpiry() })
    .run();

  res.json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      rating: user.rating,
      gamesPlayed: user.gamesPlayed,
      wins: user.wins,
      losses: user.losses,
      draws: user.draws,
    },
  });
});

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────

router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) {
    res.status(400).json({ error: "Missing refresh token" });
    return;
  }

  let payload: TokenPayload;
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as TokenPayload;
  } catch {
    res.status(401).json({ error: "Invalid or expired refresh token" });
    return;
  }

  // Check it's still in the DB (not revoked)
  const stored = db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.token, refreshToken))
    .get();

  if (!stored) {
    res.status(401).json({ error: "Refresh token revoked" });
    return;
  }

  const newPayload: TokenPayload = { sub: payload.sub, username: payload.username };
  const newAccessToken = signAccessToken(newPayload);

  res.json({ accessToken: newAccessToken });
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────

router.post("/logout", (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (refreshToken) {
    db.delete(refreshTokens).where(eq(refreshTokens.token, refreshToken)).run();
  }
  res.json({ ok: true });
});

export default router;
