import { DataGenerator } from '../utils/dataGenerator';

export interface CandidateData {
  firstName: string;
  lastName: string;
  email: string;
}

export function buildCandidate(overrides: Partial<CandidateData> = {}): CandidateData {
  return {
    firstName: DataGenerator.uniqueEmployeeFirstName('Cand'),
    lastName: DataGenerator.uniqueLastName(),
    email: DataGenerator.uniqueEmail('candidate'),
    ...overrides,
  };
}
