import * as dotenv from 'dotenv';

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const ENV = {
  baseUrl: requireEnv('BASE_URL'),
  adminUsername: requireEnv('ADMIN_USERNAME'),
  adminPassword: requireEnv('ADMIN_PASSWORD'),
  name: requireEnv('ENV'),
  headless: process.env.HEADLESS !== 'false',
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : undefined,
  retries: process.env.RETRIES ? Number(process.env.RETRIES) : undefined,
  selfHealEnabled: process.env.SELF_HEAL_ENABLED !== 'false',
  selfHealLogPath: process.env.SELF_HEAL_LOG_PATH ?? 'logs/healed-locators.json',
} as const;
