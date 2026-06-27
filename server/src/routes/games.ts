import { Router } from "express";
import { db } from "../db/index.js";
import { games, users } from "../db/schema.js";
import { eq } from "drizzle-orm";

const router = Router();

// GET /api/games/:id  — fetch a single game's details
router.get("/:id", (req, res) => {
  const game = db
    .select()
    .from(games)
    .where(eq(games.id, req.params.id))
    .get();

  if (!game) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  // Fetch player info
  const white = db.select().from(users).where(eq(users.id, game.whiteId)).get();
  const black = db.select().from(users).where(eq(users.id, game.blackId)).get();

  res.json({
    ...game,
    white: white ? { id: white.id, username: white.username, rating: white.rating } : null,
    black: black ? { id: black.id, username: black.username, rating: black.rating } : null,
  });
});

export default router;
