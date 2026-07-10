export enum UserRole {
  ADMIN = 'Admin',
  ESS = 'ESS',
}

export enum UserStatus {
  ENABLED = 'Enabled',
  DISABLED = 'Disabled',
}

export enum LeaveType {
  CAN_LEAVE = 'CAN - Vacation',
  US_LEAVE = 'US - Vacation',
  SICK_LEAVE = 'CAN - Sick',
}

export enum LeaveStatus {
  PENDING_APPROVAL = 'Pending Approval',
  SCHEDULED = 'Scheduled',
  TAKEN = 'Taken',
  REJECTED = 'Rejected',
  CANCELLED = 'Cancelled',
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
}

export enum MaritalStatus {
  SINGLE = 'Single',
  MARRIED = 'Married',
  OTHER = 'Other',
}

export enum EmployeeStatus {
  CONFIRMED = 'Confirmed',
  PROBATION = 'Probation',
  TERMINATED = 'Terminated',
}

export enum ClaimStatus {
  INITIATED = 'Initiated',
  SUBMITTED = 'Submitted',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  PAID = 'Paid',
}

export enum ToastType {
  SUCCESS = 'success',
  ERROR = 'error',
  INFO = 'info',
  WARNING = 'warning',
}

export enum LocatorStrategy {
  TEST_ID = 'testId',
  ROLE = 'role',
  LABEL = 'label',
  PLACEHOLDER = 'placeholder',
  TEXT = 'text',
  CSS = 'css',
  XPATH = 'xpath',
}

export enum Module {
  ADMIN = 'Admin',
  PIM = 'PIM',
  LEAVE = 'Leave',
  TIME = 'Time',
  RECRUITMENT = 'Recruitment',
  MY_INFO = 'My Info',
  PERFORMANCE = 'Performance',
  DASHBOARD = 'Dashboard',
  DIRECTORY = 'Directory',
  MAINTENANCE = 'Maintenance',
  CLAIM = 'Claim',
  BUZZ = 'Buzz',
}
