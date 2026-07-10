import { Logger } from '../utils/logger';

export interface RetryOptions {
  attempts?: number;
  delayMs?: number;
  label?: string;
}

export async function retry<T>(action: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const attempts = options.attempts ?? 3;
  const delayMs = options.delayMs ?? 1_000;
  const label = options.label ?? 'action';

  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await action();
    } catch (err) {
      lastError = err;
      if (attempt < attempts) {
        Logger.warn(`Retry helper: "${label}" failed on attempt ${attempt}/${attempts}: ${(err as Error).message}`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  Logger.error(`Retry helper: "${label}" failed after ${attempts} attempts.`);
  throw lastError;
}
