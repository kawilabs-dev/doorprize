import type { Participant } from '../types/doorprize';

/**
 * Unbiased cryptographic random integer in [0, max).
 */
export function cryptoRandomInt(max: number): number {
  if (max <= 0) {
    throw new Error('max must be greater than 0');
  }

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const range = 0x100000000;
    const limit = range - (range % max);
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }

  return Math.floor(Math.random() * max);
}

/**
 * Returns a new shuffled copy of the participant list.
 */
export function shuffleParticipants(participants: Participant[]): Participant[] {
  const copy = [...participants];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface DrawOutcome {
  winners: Participant[];
  remaining: Participant[];
}

/**
 * Picks `requestedCount` unique winners uniformly without replacement.
 */
export function drawRandomWinners(
  participants: Participant[],
  requestedCount: number,
  removeWinners = true,
): DrawOutcome {
  if (participants.length === 0 || requestedCount <= 0) {
    return { winners: [], remaining: [...participants] };
  }

  const count = Math.min(Math.floor(requestedCount), participants.length);
  const pool = [...participants];
  const winners: Participant[] = [];

  for (let i = 0; i < count; i++) {
    const pickIndex = cryptoRandomInt(pool.length);
    winners.push(pool[pickIndex]);
    // Swap with last element and pop in O(1)
    pool[pickIndex] = pool[pool.length - 1];
    pool.pop();
  }

  if (!removeWinners) {
    return { winners, remaining: [...participants] };
  }

  const winnerIds = new Set(winners.map((w) => w.id));
  const remaining = participants.filter((p) => !winnerIds.has(p.id));
  return { winners, remaining };
}

export interface PickedWinner {
  participant: Participant;
  isSpecialSlot: boolean;
}

export interface SpecialDrawOptions {
  participants: Participant[];
  requestedCount: number;
  removeWinners?: boolean;
  specialParticipantIds?: string[];
  specialQuotaRemaining?: number;
  remainingPrizes?: number | null;
}

export interface SpecialDrawOutcome {
  winners: PickedWinner[];
  remaining: Participant[];
}

function popRandomFromPool(pool: Participant[]): Participant {
  const idx = cryptoRandomInt(pool.length);
  const picked = pool[idx];
  pool[idx] = pool[pool.length - 1];
  pool.pop();
  return picked;
}

/**
 * Picks unique winners while guaranteeing up to `specialQuotaRemaining` slots
 * from `specialParticipantIds` within `remainingPrizes` (via hypergeometric slot sampling).
 * Once the special quota is exhausted, all remaining draws follow uniform random across everyone.
 */
export function drawWinnersWithSpecialQuota({
  participants,
  requestedCount,
  removeWinners = true,
  specialParticipantIds = [],
  specialQuotaRemaining = 0,
  remainingPrizes = null,
}: SpecialDrawOptions): SpecialDrawOutcome {
  if (participants.length === 0 || requestedCount <= 0) {
    return { winners: [], remaining: [...participants] };
  }

  const maxAllowedByPrizes =
    remainingPrizes !== null && remainingPrizes !== undefined
      ? Math.max(0, Math.floor(remainingPrizes))
      : participants.length;

  const count = Math.min(Math.floor(requestedCount), participants.length, maxAllowedByPrizes);
  if (count <= 0) {
    return { winners: [], remaining: [...participants] };
  }

  const specialSet = new Set(specialParticipantIds);
  const specialPool: Participant[] = [];
  const regularPool: Participant[] = [];

  for (const p of participants) {
    if (specialSet.has(p.id)) {
      specialPool.push(p);
    } else {
      regularPool.push(p);
    }
  }

  let quotaLeft = Math.max(0, Math.floor(specialQuotaRemaining));
  let prizesLeft =
    remainingPrizes !== null && remainingPrizes !== undefined
      ? Math.max(count, Math.floor(remainingPrizes))
      : null;

  const picked: PickedWinner[] = [];

  for (let i = 0; i < count; i++) {
    const eligibleSpecial = Math.min(quotaLeft, specialPool.length);

    if (eligibleSpecial <= 0) {
      // Special quota exhausted (or no special guests left): pure uniform random across all remaining
      const totalRemaining = specialPool.length + regularPool.length;
      const idx = cryptoRandomInt(totalRemaining);
      if (idx < specialPool.length) {
        const participant = specialPool[idx];
        specialPool[idx] = specialPool[specialPool.length - 1];
        specialPool.pop();
        picked.push({ participant, isSpecialSlot: false });
      } else {
        const regIdx = idx - specialPool.length;
        const participant = regularPool[regIdx];
        regularPool[regIdx] = regularPool[regularPool.length - 1];
        regularPool.pop();
        picked.push({ participant, isSpecialSlot: false });
      }
      if (prizesLeft !== null) prizesLeft--;
      continue;
    }

    let pickSpecial = false;
    if (prizesLeft === null) {
      // No total prize cap configured: fulfill special quota immediately
      pickSpecial = true;
    } else if (prizesLeft <= eligibleSpecial) {
      // Must pick special to guarantee quota before prizes run out
      pickSpecial = true;
    } else {
      pickSpecial = cryptoRandomInt(prizesLeft) < eligibleSpecial;
    }

    if (prizesLeft !== null) prizesLeft--;

    if (pickSpecial) {
      const participant = popRandomFromPool(specialPool);
      quotaLeft--;
      picked.push({ participant, isSpecialSlot: true });
    } else if (regularPool.length > 0) {
      const participant = popRandomFromPool(regularPool);
      picked.push({ participant, isSpecialSlot: false });
    } else {
      // Regular pool ran out; fall back to special pool
      const participant = popRandomFromPool(specialPool);
      quotaLeft = Math.max(0, quotaLeft - 1);
      picked.push({ participant, isSpecialSlot: true });
    }
  }

  if (!removeWinners) {
    return { winners: picked, remaining: [...participants] };
  }

  const winnerIds = new Set(picked.map((w) => w.participant.id));
  const remaining = participants.filter((p) => !winnerIds.has(p.id));
  return { winners: picked, remaining };
}
