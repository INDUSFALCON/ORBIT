import { describe, expect, it } from 'vitest';
import type { Keyframe } from '@/types/animation';
import { applyEasing, evaluateTrackValue } from './keyframeEvaluator';

describe('keyframeEvaluator', () => {
  it('returns fallback when track is empty', () => {
    expect(evaluateTrackValue([], 1.5, 42)).toBe(42);
    expect(evaluateTrackValue(undefined, 1.5, -3)).toBe(-3);
  });

  it('clamps outside first and last keyframe', () => {
    const kfs: Keyframe[] = [
      { id: '1', time: 1, value: 10, easing: 'linear' },
      { id: '2', time: 3, value: 30, easing: 'linear' },
    ];
    expect(evaluateTrackValue(kfs, 0, 0)).toBe(10);
    expect(evaluateTrackValue(kfs, 5, 0)).toBe(30);
  });

  it('interpolates linearly at midpoint', () => {
    const kfs: Keyframe[] = [
      { id: '1', time: 0, value: 0, easing: 'linear' },
      { id: '2', time: 4, value: 100, easing: 'linear' },
    ];
    expect(evaluateTrackValue(kfs, 2, 0)).toBeCloseTo(50, 5);
  });

  it('applies easeInOut monotonically and hits endpoints exactly', () => {
    expect(applyEasing(0, 'easeInOut')).toBe(0);
    expect(applyEasing(0.5, 'easeInOut')).toBeCloseTo(0.5, 5);
    expect(applyEasing(1, 'easeInOut')).toBe(1);
    expect(applyEasing(0.25, 'easeInOut')).toBeLessThan(0.25);
  });
});
