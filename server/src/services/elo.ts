/**
 * Classic ELO rating calculation.
 * K-factor: 32 for players with < 30 games, 24 otherwise.
 */

const K_NEW = 32;
const K_ESTABLISHED = 24;

function kFactor(gamesPlayed: number): number {
  return gamesPlayed < 30 ? K_NEW : K_ESTABLISHED;
}

function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export interface EloResult {
  whiteDelta: number;
  blackDelta: number;
  newWhiteRating: number;
  newBlackRating: number;
}

/**
 * @param result  "white" | "black" | "draw"
 */
export function calculateElo(
  whiteRating: number,
  blackRating: number,
  whiteGamesPlayed: number,
  blackGamesPlayed: number,
  result: "white" | "black" | "draw"
): EloResult {
  const expectedWhite = expectedScore(whiteRating, blackRating);
  const expectedBlack = 1 - expectedWhite;

  const actualWhite = result === "white" ? 1 : result === "draw" ? 0.5 : 0;
  const actualBlack = 1 - actualWhite;

  const whiteDelta = Math.round(kFactor(whiteGamesPlayed) * (actualWhite - expectedWhite));
  const blackDelta = Math.round(kFactor(blackGamesPlayed) * (actualBlack - expectedBlack));

  return {
    whiteDelta,
    blackDelta,
    newWhiteRating: Math.max(100, whiteRating + whiteDelta),
    newBlackRating: Math.max(100, blackRating + blackDelta),
  };
}
