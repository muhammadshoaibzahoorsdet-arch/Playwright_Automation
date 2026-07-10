export const ROUTES = {
  LOGIN: '/web/index.php/auth/login',
  FORGOT_PASSWORD: '/web/index.php/auth/requestPasswordResetCode',
  DASHBOARD: '/web/index.php/dashboard/index',
  ADMIN_USERS: '/web/index.php/admin/viewSystemUsers',
  ADMIN_ADD_USER: '/web/index.php/admin/saveSystemUser',
  PIM_EMPLOYEE_LIST: '/web/index.php/pim/viewEmployeeList',
  PIM_ADD_EMPLOYEE: '/web/index.php/pim/addEmployee',
  PIM_MY_DETAILS: '/web/index.php/pim/viewMyDetails',
  LEAVE_MODULE: '/web/index.php/leave/viewLeaveModule',
  LEAVE_APPLY: '/web/index.php/leave/applyLeave',
  LEAVE_LIST: '/web/index.php/leave/viewLeaveList',
  TIME_TIMESHEETS: '/web/index.php/time/viewEmployeeTimesheet',
  RECRUITMENT_CANDIDATES: '/web/index.php/recruitment/viewCandidates',
  RECRUITMENT_VACANCIES: '/web/index.php/recruitment/viewJobVacancy',
  MY_INFO: '/web/index.php/pim/viewMyDetails',
  PERFORMANCE_TRACKERS: '/web/index.php/performance/searchEvaluatePerformanceReview',
  PERFORMANCE_MY_TRACKERS: '/web/index.php/performance/viewMyPerformanceTrackerList',
  PERFORMANCE_EMPLOYEE_TRACKERS: '/web/index.php/performance/viewEmployeePerformanceTrackerList',
  DIRECTORY: '/web/index.php/directory/viewDirectory',
  MAINTENANCE: '/web/index.php/maintenance/purgeEmployee',
  CLAIM_MY_CLAIMS: '/web/index.php/claim/viewClaim',
  CLAIM_ASSIGN: '/web/index.php/claim/assignClaim',

  BUZZ: '/web/index.php/buzz/viewBuzz',
} as const;

export type RouteKey = keyof typeof ROUTES;
