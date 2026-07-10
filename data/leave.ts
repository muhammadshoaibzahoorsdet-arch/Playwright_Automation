import { DateHelper } from '../utils/dateHelper';
import { DataGenerator } from '../utils/dataGenerator';
import { LeaveApplication } from '../utils/types';

export function buildLeaveApplication(overrides: Partial<LeaveApplication> = {}): LeaveApplication {
  const fromDate = DateHelper.daysFromNowISO(7);
  return {
    leaveType: 'CAN - Personal',
    fromDate,
    toDate: fromDate,
    comment: DataGenerator.randomComment(),
    ...overrides,
  };
}

export const BOUNDARY_LEAVE_DATES = {
  pastDate: DateHelper.pastDateISO(30),
  farFuture: DateHelper.daysFromNowISO(365),
  toDateBeforeFromDate: {
    fromDate: DateHelper.daysFromNowISO(10),
    toDate: DateHelper.daysFromNowISO(5),
  },
};
