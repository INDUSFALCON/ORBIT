import path from 'node:path';

/**
 * Ensures an IPC sender frame originates from our trusted local application URL.
 */
export function assertTrustedSender(senderUrl: string, isDev: boolean): void {
  if (!senderUrl) {
    throw new Error('Rejected IPC call with empty sender URL.');
  }
  if (isDev) {
    if (senderUrl.startsWith('http://localhost:5173')) {
      return;
    }
  } else if (senderUrl.startsWith('file://')) {
    return;
  }
  throw new Error(`Rejected untrusted IPC sender: ${senderUrl}`);
}

/**
 * Validates that a file path is non-empty, absolute, and matches an allowed extension.
 */
export function validateFilePath(
  rawPath: unknown,
  allowedExtensions: readonly string[],
): string {
  if (typeof rawPath !== 'string' || rawPath.trim().length === 0) {
    throw new Error('Invalid file path.');
  }
  const resolved = path.resolve(rawPath);
  const ext = path.extname(resolved).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    throw new Error(`Disallowed file extension: ${ext || '(none)'}`);
  }
  return resolved;
}
