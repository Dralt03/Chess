import { Router } from "express";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";

const router = Router();

// GET /api/users/:username
router.get("/:username", (req, res) => {
  const user = db
    .select({
      id: users.id,
      username: users.username,
      rating: users.rating,
      gamesPlayed: users.gamesPlayed,
      wins: users.wins,
      losses: users.losses,
      draws: users.draws,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, req.params.username))
    .get();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json(user);
});

export default router;
