import { DataGenerator } from '../utils/dataGenerator';
import { Employee } from '../utils/types';

export function buildEmployee(overrides: Partial<Employee> = {}): Employee {
  return {
    firstName: DataGenerator.uniqueEmployeeFirstName(),
    lastName: DataGenerator.uniqueLastName(),
    ...overrides,
  };
}

export const BOUNDARY_EMPLOYEE_NAMES = {
  singleChar: { firstName: 'A', lastName: 'B' } as Employee,
  maxLength: { firstName: 'A'.repeat(140), lastName: 'B'.repeat(140) } as Employee,
  specialChars: { firstName: "O'Brien-Test", lastName: "D'Souza_99" } as Employee,
  unicode: { firstName: 'José', lastName: 'Müller' } as Employee,
};
