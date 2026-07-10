import { DataGenerator } from '../utils/dataGenerator';
import { UserRole, UserStatus } from '../constants/enums';
import { SystemUser } from '../utils/types';

export function buildSystemUser(overrides: Partial<SystemUser> = {}): SystemUser {
  return {
    userRole: UserRole.ESS,
    employeeName: '',
    username: DataGenerator.uniqueUsername(),
    password: DataGenerator.strongPassword(),
    status: UserStatus.ENABLED,
    ...overrides,
  };
}
