import type { EasingType, Keyframe } from '@/types/animation';

export function applyEasing(t: number, easing: EasingType): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return x;
    case 'easeIn':
      return x * x * x;
    case 'easeOut':
      return 1 - Math.pow(1 - x, 3);
    case 'easeInOut':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'expoOut':
      return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    case 'backOut': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
  }
}

/**
 * Evaluates a sorted keyframe track deterministically at a given timestamp.
 * Uses the target keyframe's easing curve when interpolating from `prev` to `next`.
 */
export function evaluateTrackValue(
  keyframes: readonly Keyframe[] | undefined,
  time: number,
  fallbackValue: number,
): number {
  if (!keyframes || keyframes.length === 0) {
    return fallbackValue;
  }

  if (keyframes.length === 1 || time <= keyframes[0].time) {
    return keyframes[0].value;
  }

  const last = keyframes[keyframes.length - 1];
  if (time >= last.time) {
    return last.value;
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (time >= a.time && time <= b.time) {
      const span = b.time - a.time;
      if (span <= 1e-6) return b.value;
      const rawT = (time - a.time) / span;
      const easedT = applyEasing(rawT, b.easing);
      return a.value + (b.value - a.value) * easedT;
    }
  }

  return last.value;
}
