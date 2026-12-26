export type ExportResolution = '1080p' | '2k' | '4k';

export type ExportAspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export type ImageExportFormat = 'png' | 'jpg' | 'transparent-png';

export type VideoExportFps = 24 | 30 | 60;

export interface ExportDimensions {
  width: number;
  height: number;
}
