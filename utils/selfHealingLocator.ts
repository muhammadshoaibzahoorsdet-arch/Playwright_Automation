import * as fs from 'fs';
import * as path from 'path';
import { Locator, Page } from '@playwright/test';
import { LocatorStrategy } from '../constants/enums';
import { TIMEOUTS } from '../constants/timeouts';
import { HealedLocatorRecord, LocatorCandidate, LocatorDefinition } from './types';
import { Logger } from './logger';

const HEALED_LOCATORS_PATH = path.resolve(process.cwd(), 'logs', 'healed-locators.json');

function buildLocator(page: Page, candidate: LocatorCandidate): Locator {
  switch (candidate.strategy) {
    case LocatorStrategy.TEST_ID:
      return page.getByTestId(candidate.value);
    case LocatorStrategy.ROLE:
      return page.getByRole(candidate.value as any, candidate.options as any);
    case LocatorStrategy.LABEL:
      return page.getByLabel(candidate.value, candidate.options);
    case LocatorStrategy.PLACEHOLDER:
      return page.getByPlaceholder(candidate.value, candidate.options);
    case LocatorStrategy.TEXT:
      return page.getByText(candidate.value, candidate.options);
    case LocatorStrategy.CSS:
      return page.locator(candidate.value);
    case LocatorStrategy.XPATH:
      return page.locator(`xpath=${candidate.value}`);
    default:
      throw new Error(`Unsupported locator strategy: ${candidate.strategy}`);
  }
}

function readHealedRecords(): HealedLocatorRecord[] {
  try {
    if (!fs.existsSync(HEALED_LOCATORS_PATH)) return [];
    const raw = fs.readFileSync(HEALED_LOCATORS_PATH, 'utf-8');
    return raw.trim() ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistHealedRecord(record: HealedLocatorRecord): void {
  const dir = path.dirname(HEALED_LOCATORS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const records = readHealedRecords();
  records.push(record);
  fs.writeFileSync(HEALED_LOCATORS_PATH, JSON.stringify(records, null, 2), 'utf-8');
}

export interface ResolveOptions {
  timeout?: number;
  retries?: number;
  retryDelayMs?: number;
}

export class SelfHealingLocator {
  constructor(private readonly page: Page) {}

  async resolve(definition: LocatorDefinition, options: ResolveOptions = {}): Promise<Locator> {
    const timeout = options.timeout ?? TIMEOUTS.MEDIUM;
    const retries = options.retries ?? 2;
    const retryDelayMs = options.retryDelayMs ?? 1_500;

    let lastError: unknown;

    for (let attempt = 1; attempt <= retries; attempt++) {
      for (let i = 0; i < definition.candidates.length; i++) {
        const candidate = definition.candidates[i];
        const locator = buildLocator(this.page, candidate);
        try {
          await locator.first().waitFor({ state: 'attached', timeout });

          if (i > 0) {
            const primary = definition.candidates[0];
            const message = `Locator "${definition.name}" healed — primary [${primary.strategy}:${primary.value}] failed, fallback #${i} [${candidate.strategy}:${candidate.value}] succeeded.`;
            Logger.heal(message);
            persistHealedRecord({
              name: definition.name,
              pageUrl: this.safeUrl(),
              failedStrategy: primary.strategy,
              failedValue: primary.value,
              healedStrategy: candidate.strategy,
              healedValue: candidate.value,
              timestamp: new Date().toISOString(),
            });
          } else {
            Logger.debug(`Locator "${definition.name}" resolved via primary strategy [${candidate.strategy}:${candidate.value}].`);
          }

          return locator;
        } catch (err) {
          lastError = err;
        }
      }

      if (attempt < retries) {
        Logger.warn(`Locator "${definition.name}" failed all ${definition.candidates.length} strategies on attempt ${attempt}/${retries}. Retrying step in ${retryDelayMs}ms.`);
        await this.page.waitForTimeout(retryDelayMs);
      }
    }

    Logger.error(`Locator "${definition.name}" could not be resolved through any of ${definition.candidates.length} strategies after ${retries} attempt(s).`);
    throw new Error(
      `SelfHealingLocator: unable to resolve locator "${definition.name}". Last error: ${(lastError as Error)?.message ?? 'unknown'}`,
    );
  }

  private safeUrl(): string {
    try {
      return this.page.url();
    } catch {
      return 'unknown';
    }
  }
}
