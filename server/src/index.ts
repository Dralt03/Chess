import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server as SocketServer } from "socket.io";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import gamesRouter from "./routes/games.js";
import type { ClientToServerEvents, ServerToClientEvents } from "./types/index.js";

const app = express();
const httpServer = createServer(app);

const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:3000";

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

// ─── REST Routes ──────────────────────────────────────────────────────────────

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/games", gamesRouter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", ts: new Date().toISOString() });
});

// ─── Socket.io ────────────────────────────────────────────────────────────────

export const io = new SocketServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: CLIENT_URL, credentials: true },
});

// Socket.io handlers will be wired up in Phase 2.
// For now, attach the instance and log connections.
io.on("connection", (socket) => {
  console.log(`[socket] connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`[socket] disconnected: ${socket.id}`);
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = Number(process.env.PORT ?? 3001);
httpServer.listen(PORT, () => {
  console.log(`\n Chess server running on http://localhost:${PORT}`);
  console.log(`   → REST API:  http://localhost:${PORT}/api/health`);
  console.log(`   → Socket.io: ws://localhost:${PORT}\n`);
});
