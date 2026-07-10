import { LocatorStrategy } from '../constants/enums';

export interface Credentials {
  username: string;
  password: string;
}

export interface LocatorCandidate {
  strategy: LocatorStrategy;
  value: string;
  options?: Record<string, unknown>;
}

export interface LocatorDefinition {
  name: string;
  candidates: LocatorCandidate[];
}

export interface HealedLocatorRecord {
  name: string;
  pageUrl: string;
  failedStrategy: string;
  failedValue: string;
  healedStrategy: string;
  healedValue: string;
  timestamp: string;
}

export interface SystemUser {
  userRole: string;
  employeeName: string;
  username: string;
  password: string;
  status: string;
}

export interface Employee {
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId?: string;
  otherId?: string;
  driverLicenseNumber?: string;
  licenseExpiryDate?: string;
  ssnNumber?: string;
  sinNumber?: string;
  nationality?: string;
  maritalStatus?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female';
}

export interface LeaveApplication {
  leaveType: string;
  fromDate: string;
  toDate: string;
  comment?: string;
}

export interface ClaimRequest {
  event: string;
  currency: string;
  remarks?: string;
}

export interface TableRow {
  [column: string]: string;
}

export interface ApiResponseAssertion {
  status: number;
  bodyContains?: string;
}
