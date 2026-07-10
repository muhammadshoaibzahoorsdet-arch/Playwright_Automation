import { LocatorStrategy } from '../constants/enums';
import { LocatorCandidate, LocatorDefinition } from './types';

export interface LocatorSpec {
  testId?: string;
  role?: { name: string; options?: Record<string, unknown> };
  label?: string;
  placeholder?: string;
  text?: string;
  css?: string;
  xpath?: string;
}

export function defineLocator(name: string, spec: LocatorSpec): LocatorDefinition {
  const candidates: LocatorCandidate[] = [];

  if (spec.testId) {
    candidates.push({ strategy: LocatorStrategy.TEST_ID, value: spec.testId });
  }
  if (spec.role) {
    candidates.push({ strategy: LocatorStrategy.ROLE, value: spec.role.name, options: spec.role.options });
  }
  if (spec.label) {
    candidates.push({ strategy: LocatorStrategy.LABEL, value: spec.label });
  }
  if (spec.placeholder) {
    candidates.push({ strategy: LocatorStrategy.PLACEHOLDER, value: spec.placeholder });
  }
  if (spec.text) {
    candidates.push({ strategy: LocatorStrategy.TEXT, value: spec.text });
  }
  if (spec.css) {
    candidates.push({ strategy: LocatorStrategy.CSS, value: spec.css });
  }
  if (spec.xpath) {
    candidates.push({ strategy: LocatorStrategy.XPATH, value: spec.xpath });
  }

  if (candidates.length === 0) {
    throw new Error(`defineLocator("${name}"): at least one locator strategy must be provided`);
  }

  return { name, candidates };
}
