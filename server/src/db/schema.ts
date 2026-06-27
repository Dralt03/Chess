import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rating: integer("rating").notNull().default(1200),
  gamesPlayed: integer("games_played").notNull().default(0),
  wins: integer("wins").notNull().default(0),
  losses: integer("losses").notNull().default(0),
  draws: integer("draws").notNull().default(0),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─── Games ────────────────────────────────────────────────────────────────────

export const games = sqliteTable("games", {
  id: text("id").primaryKey(),
  whiteId: text("white_id")
    .notNull()
    .references(() => users.id),
  blackId: text("black_id")
    .notNull()
    .references(() => users.id),
  /** waiting | active | finished */
  status: text("status").notNull().default("waiting"),
  /** white | black | draw | aborted | null (still active) */
  result: text("result"),
  pgn: text("pgn").notNull().default(""),
  /** FEN of the current position */
  fen: text("fen")
    .notNull()
    .default("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"),
  whiteRatingBefore: integer("white_rating_before").notNull(),
  blackRatingBefore: integer("black_rating_before").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  finishedAt: text("finished_at"),
});

// ─── Moves ────────────────────────────────────────────────────────────────────

export const moves = sqliteTable("moves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gameId: text("game_id")
    .notNull()
    .references(() => games.id),
  moveNumber: integer("move_number").notNull(),
  /** Standard Algebraic Notation e.g. "e4", "Nf3", "O-O" */
  san: text("san").notNull(),
  /** Full FEN string after this move */
  fenAfter: text("fen_after").notNull(),
  playedAt: text("played_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─── Refresh Tokens ───────────────────────────────────────────────────────────

export const refreshTokens = sqliteTable("refresh_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  token: text("token").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});
