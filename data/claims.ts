import { DataGenerator } from '../utils/dataGenerator';
import { ClaimRequest } from '../utils/types';

export function buildClaimRequest(overrides: Partial<ClaimRequest> = {}): ClaimRequest {
  return {
    event: 'Travel Allowance',
    currency: 'Euro',
    remarks: DataGenerator.randomComment(),
    ...overrides,
  };
}
