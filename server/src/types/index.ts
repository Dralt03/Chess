// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface TokenPayload {
  sub: string;  // user id
  username: string;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export interface PublicUser {
  id: string;
  username: string;
  rating: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  createdAt: string;
}

// ─── Games ────────────────────────────────────────────────────────────────────

export type GameStatus = "waiting" | "active" | "finished";
export type GameResult = "white" | "black" | "draw" | "aborted";

export interface GameSummary {
  id: string;
  white: Pick<PublicUser, "id" | "username" | "rating">;
  black: Pick<PublicUser, "id" | "username" | "rating">;
  status: GameStatus;
  result?: GameResult;
  spectatorCount: number;
  createdAt: string;
}

export interface GameDetail extends GameSummary {
  fen: string;
  pgn: string;
  moves: MoveRecord[];
}

// ─── Moves ────────────────────────────────────────────────────────────────────

export interface MoveRecord {
  id: number;
  moveNumber: number;
  san: string;
  fenAfter: string;
  playedAt: string;
}

// ─── Socket Events ───────────────────────────────────────────────────────────
// These serve as documentation for what the socket layer emits / receives.

export interface ClientToServerEvents {
  join_queue: () => void;
  cancel_queue: () => void;
  make_move: (payload: { gameId: string; move: { from: string; to: string; promotion?: string } }) => void;
  resign: (payload: { gameId: string }) => void;
  offer_draw: (payload: { gameId: string }) => void;
  respond_draw: (payload: { gameId: string; accept: boolean }) => void;
  spectate_game: (payload: { gameId: string }) => void;
  stop_spectating: (payload: { gameId: string }) => void;
  list_games: () => void;
}

export interface ServerToClientEvents {
  queued: (payload: { position: number }) => void;
  queue_cancelled: () => void;
  game_start: (payload: { gameId: string; white: PublicUser; black: PublicUser; fen: string }) => void;
  move_made: (payload: { gameId: string; san: string; fen: string; turn: "w" | "b"; moveNumber: number }) => void;
  game_end: (payload: { gameId: string; result: GameResult; ratingDelta: { white: number; black: number } }) => void;
  draw_offered: (payload: { gameId: string; by: string }) => void;
  draw_declined: (payload: { gameId: string }) => void;
  spectator_count: (payload: { gameId: string; count: number }) => void;
  active_games: (games: GameSummary[]) => void;
  error: (payload: { code: string; message: string }) => void;
}
