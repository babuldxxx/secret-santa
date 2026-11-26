import crypto from "node:crypto";

/**
 * Generates a single-cycle Secret Santa pairing so every participant gives
 * and receives exactly once, and nobody can draw themselves.
 */
export function generatePairs(participantIds: string[]): Map<string, string> {
  if (participantIds.length < 2) {
    throw new Error("Для жеребьёвки нужно минимум 2 участника");
  }

  const shuffled = [...participantIds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const pairs = new Map<string, string>();
  for (let i = 0; i < shuffled.length; i++) {
    const giver = shuffled[i];
    const receiver = shuffled[(i + 1) % shuffled.length];
    pairs.set(giver, receiver);
  }

  return pairs;
}

export function generateShortId(prefix = ""): string {
  const random = crypto.randomBytes(4).toString("hex");
  return prefix ? `${prefix}-${random}` : random;
}

export function generateSecretToken(): string {
  return crypto.randomBytes(16).toString("hex");
}
