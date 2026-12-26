import { describe, expect, it } from 'vitest';
import { computeExportDimensions } from './exportDimensions';

describe('computeExportDimensions', () => {
  it('computes 16:9 standard resolutions accurately', () => {
    expect(computeExportDimensions('1080p', '16:9')).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(computeExportDimensions('2k', '16:9')).toEqual({
      width: 2560,
      height: 1440,
    });
    expect(computeExportDimensions('4k', '16:9')).toEqual({
      width: 3840,
      height: 2160,
    });
  });

  it('computes portrait and square aspect ratios with even dimensions', () => {
    expect(computeExportDimensions('4k', '9:16')).toEqual({
      width: 2160,
      height: 3840,
    });
    expect(computeExportDimensions('4k', '1:1')).toEqual({
      width: 2160,
      height: 2160,
    });
    expect(computeExportDimensions('4k', '4:5')).toEqual({
      width: 2160,
      height: 2700,
    });
  });
});
