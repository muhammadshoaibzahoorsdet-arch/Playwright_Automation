import { Credentials } from '../utils/types';
import { ENV } from '../config/environment';

export const VALID_ADMIN_CREDENTIALS: Credentials = {
  username: ENV.adminUsername,
  password: ENV.adminPassword,
};

export const INVALID_CREDENTIALS: Credentials = {
  username: 'invalidUser',
  password: 'invalidPass',
};

export const SQL_INJECTION_CREDENTIALS: Credentials = {
  username: "' OR '1'='1",
  password: "' OR '1'='1",
};

export const XSS_PAYLOAD_CREDENTIALS: Credentials = {
  username: '<script>alert(1)</script>',
  password: '<script>alert(1)</script>',
};

export const BOUNDARY_CREDENTIALS = {
  singleCharUsername: { username: 'A', password: 'admin123' } as Credentials,
  longUsername: { username: 'A'.repeat(60), password: 'admin123' } as Credentials,
  emptyPassword: { username: 'Admin', password: '' } as Credentials,
  whitespaceUsername: { username: '   ', password: 'admin123' } as Credentials,
};
