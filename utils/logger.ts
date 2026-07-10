import * as fs from 'fs';
import * as path from 'path';

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
  HEAL = 'HEAL',
}

const LOG_DIR = path.resolve(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'execution.log');

function ensureLogDir(): void {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function writeLine(level: LogLevel, message: string): void {
  ensureLogDir();
  const line = `[${new Date().toISOString()}] [${level}] ${message}`;
  fs.appendFileSync(LOG_FILE, line + '\n', 'utf-8');
  if (level === LogLevel.ERROR) {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const Logger = {
  info: (message: string): void => writeLine(LogLevel.INFO, message),
  warn: (message: string): void => writeLine(LogLevel.WARN, message),
  error: (message: string): void => writeLine(LogLevel.ERROR, message),
  debug: (message: string): void => writeLine(LogLevel.DEBUG, message),
  heal: (message: string): void => writeLine(LogLevel.HEAL, message),
};
