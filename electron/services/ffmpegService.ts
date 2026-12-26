import { execFileSync, spawn, type ChildProcessByStdio } from 'node:child_process';
import fs from 'node:fs';
import type { Readable, Writable } from 'node:stream';
import { app } from 'electron';

interface VideoSessionConfig {
  outputPath: string;
  width: number;
  height: number;
  fps: number;
  totalFrames: number;
}

interface ActiveSession {
  config: VideoSessionConfig;
  proc: ChildProcessByStdio<Writable, null, Readable>;
  expectedFrameBytes: number;
  framesWritten: number;
  stderrTail: string;
  closedPromise: Promise<number | null>;
}

function resolveFfmpegExecutable(): {
  path: string | null;
  source: 'bundled' | 'system' | 'none';
} {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    let staticPath = require('ffmpeg-static') as string | null;
    if (staticPath) {
      if (app.isPackaged) {
        staticPath = staticPath.replace('app.asar', 'app.asar.unpacked');
      }
      if (fs.existsSync(staticPath)) {
        return { path: staticPath, source: 'bundled' };
      }
    }
  } catch {
    // Ignore if optional bundled package is absent
  }

  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return { path: 'ffmpeg', source: 'system' };
  } catch {
    return { path: null, source: 'none' };
  }
}

class FfmpegExportService {
  private active: ActiveSession | null = null;

  checkAvailability(): {
    available: boolean;
    source: 'bundled' | 'system' | 'none';
    version: string | null;
  } {
    const resolved = resolveFfmpegExecutable();
    if (!resolved.path) {
      return { available: false, source: 'none', version: null };
    }
    try {
      const out = execFileSync(resolved.path, ['-version'], {
        encoding: 'utf8',
      });
      const firstLine = out.split(/\r?\n/)[0] ?? 'ffmpeg';
      return { available: true, source: resolved.source, version: firstLine };
    } catch {
      return { available: false, source: 'none', version: null };
    }
  }

  startSession(config: VideoSessionConfig): void {
    if (this.active) {
      throw new Error('A video export is already in progress.');
    }

    const resolved = resolveFfmpegExecutable();
    if (!resolved.path) {
      throw new Error('FFmpeg binary is not available.');
    }

    const args = [
      '-y',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgba',
      '-video_size',
      `${config.width}x${config.height}`,
      '-framerate',
      String(config.fps),
      '-i',
      'pipe:0',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '17',
      '-preset',
      'medium',
      '-movflags',
      '+faststart',
      config.outputPath,
    ];

    const proc = spawn(resolved.path, args, {
      stdio: ['pipe', 'ignore', 'pipe'],
      windowsHide: true,
    });

    let stderrTail = '';
    proc.stderr.on('data', (chunk: Buffer) => {
      stderrTail = (stderrTail + chunk.toString('utf8')).slice(-4000);
      if (this.active && this.active.proc === proc) {
        this.active.stderrTail = stderrTail;
      }
    });

    const closedPromise = new Promise<number | null>((resolve, reject) => {
      proc.once('error', (err) => reject(err));
      proc.once('close', (code) => resolve(code));
    });

    this.active = {
      config,
      proc,
      expectedFrameBytes: config.width * config.height * 4,
      framesWritten: 0,
      stderrTail: '',
      closedPromise,
    };
  }

  async writeFrame(rgbaBytes: Uint8Array): Promise<void> {
    const session = this.active;
    if (!session) {
      throw new Error('No active video export session.');
    }
    if (rgbaBytes.byteLength !== session.expectedFrameBytes) {
      throw new Error(
        `Invalid frame buffer size: expected ${session.expectedFrameBytes}, got ${rgbaBytes.byteLength}.`,
      );
    }

    const ok = session.proc.stdin.write(rgbaBytes);
    session.framesWritten += 1;
    if (!ok) {
      await new Promise<void>((resolve, reject) => {
        const onDrain = () => {
          cleanup();
          resolve();
        };
        const onError = (err: Error) => {
          cleanup();
          reject(err);
        };
        const cleanup = () => {
          session.proc.stdin.off('drain', onDrain);
          session.proc.stdin.off('error', onError);
        };
        session.proc.stdin.once('drain', onDrain);
        session.proc.stdin.once('error', onError);
      });
    }
  }

  async finishSession(): Promise<{ outputPath: string; sizeBytes: number }> {
    const session = this.active;
    if (!session) {
      throw new Error('No active video export session.');
    }

    try {
      session.proc.stdin.end();
      const exitCode = await session.closedPromise;
      if (exitCode !== 0) {
        throw new Error(
          `FFmpeg exited with code ${String(exitCode)}: ${session.stderrTail.trim() || 'Unknown encoding error'}`,
        );
      }
      const stat = await fs.promises.stat(session.config.outputPath);
      return {
        outputPath: session.config.outputPath,
        sizeBytes: stat.size,
      };
    } finally {
      this.active = null;
    }
  }

  async cancelSession(): Promise<void> {
    const session = this.active;
    if (!session) return;
    this.active = null;
    try {
      session.proc.stdin.destroy();
      session.proc.kill('SIGKILL');
      await session.closedPromise.catch(() => null);
    } finally {
      await fs.promises.unlink(session.config.outputPath).catch(() => undefined);
    }
  }
}

export const ffmpegService = new FfmpegExportService();
