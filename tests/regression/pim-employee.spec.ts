import { test, expect } from '../../fixtures/pageFixtures';
import { BOUNDARY_EMPLOYEE_NAMES } from '../../data/employees';

test.describe.serial('PIM - Employee List', () => {
  test('TC-PIM-001 Employee list renders with table and Add button @smoke @sanity @ui', async ({ pimEmployeeListPage }) => {
    await pimEmployeeListPage.open();
    const headers = await pimEmployeeListPage.table.headerTexts();
    expect(headers.join(' ')).toMatch(/Name/);
  });

  test('TC-PIM-002 Add Employee form validates required fields on empty submit @regression @negative @validation', async ({ pimAddEmployeePage }) => {
    await pimAddEmployeePage.open();
    await pimAddEmployeePage.submitEmptyForm();
    await pimAddEmployeePage.expectRequiredErrors(1);
  });

  test('TC-PIM-005 Search for a non-existent employee shows No Records Found @functional @negative', async ({ pimEmployeeListPage }) => {
    await pimEmployeeListPage.open();
    await pimEmployeeListPage.searchByEmployeeId('999999999');
    await pimEmployeeListPage.expectNoRecordsFound();
  });

  test('TC-PIM-008 Employee name with unicode characters is accepted @boundary @positive @i18n', async ({ pimAddEmployeePage }) => {
    await pimAddEmployeePage.open();
    await pimAddEmployeePage.addEmployee(BOUNDARY_EMPLOYEE_NAMES.unicode);
    await pimAddEmployeePage.expectRedirectedToEmployeeProfile();
  });

  test('TC-PIM-009 Employee list search input reset clears filters @functional @ui', async ({ pimEmployeeListPage }) => {
    await pimEmployeeListPage.open();
    await pimEmployeeListPage.searchByEmployeeId('does-not-exist');
    await pimEmployeeListPage.resetFilters();
    const count = await pimEmployeeListPage.getRowCount();
    expect(count).toBeGreaterThan(0);
  });
});
