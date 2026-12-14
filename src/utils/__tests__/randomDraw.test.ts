import { describe, expect, it } from 'vitest';
import type { Participant } from '../../types/doorprize';
import {
  drawRandomWinners,
  drawWinnersWithSpecialQuota,
  shuffleParticipants,
} from '../randomDraw';

const makeParticipants = (n: number, prefix = 'id'): Participant[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefix}-${i + 1}`,
    name: `Peserta ${prefix} ${i + 1}`,
    ticketNo: String(i + 1).padStart(3, '0'),
  }));

describe('drawRandomWinners', () => {
  it('picks exact requested number of unique winners and removes them from remaining', () => {
    const pool = makeParticipants(10);
    const { winners, remaining } = drawRandomWinners(pool, 4, true);

    expect(winners).toHaveLength(4);
    expect(remaining).toHaveLength(6);

    const winnerIds = new Set(winners.map((w) => w.id));
    expect(winnerIds.size).toBe(4);
    for (const rem of remaining) {
      expect(winnerIds.has(rem.id)).toBe(false);
    }
  });

  it('clamps requestedCount to pool length when requestedCount exceeds participants', () => {
    const pool = makeParticipants(3);
    const { winners, remaining } = drawRandomWinners(pool, 10, true);

    expect(winners).toHaveLength(3);
    expect(remaining).toHaveLength(0);
  });

  it('keeps participants intact when removeWinners is false', () => {
    const pool = makeParticipants(5);
    const { winners, remaining } = drawRandomWinners(pool, 2, false);

    expect(winners).toHaveLength(2);
    expect(remaining).toHaveLength(5);
  });

  it('returns empty winners on empty pool or non-positive count', () => {
    expect(drawRandomWinners([], 3)).toEqual({ winners: [], remaining: [] });
    const pool = makeParticipants(3);
    const zeroResult = drawRandomWinners(pool, 0);
    expect(zeroResult.winners).toHaveLength(0);
    expect(zeroResult.remaining).toHaveLength(3);
  });

  it('shuffleParticipants preserves all elements without mutation', () => {
    const pool = makeParticipants(15);
    const originalIds = pool.map((p) => p.id);
    const shuffled = shuffleParticipants(pool);

    expect(shuffled).toHaveLength(15);
    expect(pool.map((p) => p.id)).toEqual(originalIds);
    expect(new Set(shuffled.map((p) => p.id))).toEqual(new Set(originalIds));
  });
});

describe('drawWinnersWithSpecialQuota', () => {
  it('guarantees exact 5 special winners across 30 total prizes', () => {
    const specials = makeParticipants(7, 'vip');
    const regulars = makeParticipants(53, 'reg');
    let pool = [...specials, ...regulars];
    const specialIds = specials.map((s) => s.id);

    let remainingPrizes = 30;
    let specialQuotaRemaining = 5;
    let totalSpecialPicked = 0;
    let totalDrawn = 0;

    // Simulate 6 rounds of 5 draws each = 30 prizes
    for (let round = 0; round < 6; round++) {
      const outcome = drawWinnersWithSpecialQuota({
        participants: pool,
        requestedCount: 5,
        removeWinners: true,
        specialParticipantIds: specialIds,
        specialQuotaRemaining,
        remainingPrizes,
      });

      const specialInRound = outcome.winners.filter((w) => w.isSpecialSlot).length;
      totalSpecialPicked += specialInRound;
      specialQuotaRemaining -= specialInRound;
      remainingPrizes -= outcome.winners.length;
      totalDrawn += outcome.winners.length;
      pool = outcome.remaining;
    }

    expect(totalDrawn).toBe(30);
    expect(totalSpecialPicked).toBe(5);
    expect(specialQuotaRemaining).toBe(0);
    expect(pool).toHaveLength(30);
  });

  it('caps drawn winners at remainingPrizes limit', () => {
    const pool = makeParticipants(20);
    const outcome = drawWinnersWithSpecialQuota({
      participants: pool,
      requestedCount: 10,
      remainingPrizes: 3,
    });

    expect(outcome.winners).toHaveLength(3);
    expect(outcome.remaining).toHaveLength(17);
  });

  it('handles special pool smaller than specialQuota without crashing', () => {
    const specials = makeParticipants(2, 'vip');
    const regulars = makeParticipants(8, 'reg');
    const pool = [...specials, ...regulars];

    const outcome = drawWinnersWithSpecialQuota({
      participants: pool,
      requestedCount: 10,
      specialParticipantIds: specials.map((s) => s.id),
      specialQuotaRemaining: 5,
      remainingPrizes: 10,
    });

    expect(outcome.winners).toHaveLength(10);
    expect(outcome.winners.filter((w) => w.isSpecialSlot)).toHaveLength(2);
    expect(outcome.remaining).toHaveLength(0);
  });

  it('draws normally across all remaining participants once special quota is exhausted', () => {
    const specials = makeParticipants(3, 'vip');
    const regulars = makeParticipants(2, 'reg');
    const pool = [...specials, ...regulars];

    const outcome = drawWinnersWithSpecialQuota({
      participants: pool,
      requestedCount: 5,
      specialParticipantIds: specials.map((s) => s.id),
      specialQuotaRemaining: 0,
      remainingPrizes: 5,
    });

    expect(outcome.winners).toHaveLength(5);
    expect(outcome.winners.every((w) => w.isSpecialSlot === false)).toBe(true);
  });
});
