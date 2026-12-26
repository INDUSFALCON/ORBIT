import type {
  ExportAspectRatio,
  ExportDimensions,
  ExportResolution,
} from '@/types/export';

const BASE_SHORT_SIDE: Record<ExportResolution, number> = {
  '1080p': 1080,
  '2k': 1440,
  '4k': 2160,
};

/**
 * Computes exact even pixel dimensions (divisible by 2 for H.264/FFmpeg compatibility)
 * for any resolution tier and aspect ratio.
 */
export function computeExportDimensions(
  resolution: ExportResolution,
  aspectRatio: ExportAspectRatio,
): ExportDimensions {
  const shortSide = BASE_SHORT_SIDE[resolution];

  switch (aspectRatio) {
    case '16:9':
      return {
        width: Math.round((shortSide * 16) / 9),
        height: shortSide,
      };
    case '9:16':
      return {
        width: shortSide,
        height: Math.round((shortSide * 16) / 9),
      };
    case '1:1':
      return {
        width: shortSide,
        height: shortSide,
      };
    case '4:5':
      return {
        width: shortSide,
        height: Math.round((shortSide * 5) / 4),
      };
  }
}
