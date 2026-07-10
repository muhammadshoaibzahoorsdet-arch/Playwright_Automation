import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../utils/logger';

const HEALED_LOCATORS_PATH = path.resolve(process.cwd(), 'logs', 'healed-locators.json');

async function globalTeardown(): Promise<void> {
  if (!fs.existsSync(HEALED_LOCATORS_PATH)) {
    Logger.info('[global-teardown] No locator healing events recorded this run.');
    return;
  }

  try {
    const records = JSON.parse(fs.readFileSync(HEALED_LOCATORS_PATH, 'utf-8'));
    if (Array.isArray(records) && records.length > 0) {
      Logger.warn(`[global-teardown] ${records.length} locator(s) required self-healing this run:`);
      for (const record of records) {
        Logger.warn(`  - "${record.name}": [${record.failedStrategy}:${record.failedValue}] -> [${record.healedStrategy}:${record.healedValue}] on ${record.pageUrl}`);
      }
      Logger.warn(`[global-teardown] Review logs/healed-locators.json and update the affected Page Object locators.`);
    } else {
      Logger.info('[global-teardown] No locator healing events recorded this run.');
    }
  } catch (err) {
    Logger.error(`[global-teardown] Failed to parse healed-locators.json: ${(err as Error).message}`);
  }
}

export default globalTeardown;
