import { test, expect } from '../../fixtures/pageFixtures';
import { buildCandidate } from '../../data/candidates';

test.describe('Recruitment Module', () => {
  test.beforeEach(async ({ recruitmentPage }) => {
    await recruitmentPage.openCandidates();
  });

  test('TC-RECRUIT-001 Candidates list renders with Add button @smoke @sanity @ui', async ({ recruitmentPage, page }) => {
    await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
    await recruitmentPage.table.headerTexts();
  });

  test('TC-RECRUIT-002 Add Candidate form validates required fields @regression @negative @validation', async ({ recruitmentPage }) => {
    await recruitmentPage.submitEmptyForm();
    await recruitmentPage.expectValidationErrors(1);
  });

  test('TC-RECRUIT-003 Add a new candidate end-to-end (CRUD: Create) @functional @crud @regression', async ({ recruitmentPage }) => {
    const candidate = buildCandidate();
    await recruitmentPage.addCandidate(candidate.firstName, candidate.lastName, candidate.email);
    await recruitmentPage.expectToast(/Successfully Saved/i);
    await recruitmentPage.expectCandidateInTable(`${candidate.firstName} ${candidate.lastName}`);
  });

  test('TC-RECRUIT-004 Invalid email format is rejected @negative @validation @boundary', async ({ recruitmentPage, page }) => {
    const candidate = buildCandidate({ email: 'not-an-email' });
    await recruitmentPage.clickAddCandidate();
    await page.locator('input[name="firstName"]').fill(candidate.firstName);
    await page.locator('input[name="lastName"]').fill(candidate.lastName);
    await page.locator('.oxd-input-group:has(label:text-is("Email")) input').fill(candidate.email);
    await page.locator('button:has-text("Save")').click();
    await expect(page.locator('.oxd-input-field-error-message').first()).toBeVisible();
  });

  test('TC-RECRUIT-005 Vacancies page is reachable without error @functional @navigation', async ({ recruitmentPage, page }) => {
    await recruitmentPage.openVacancies();
    await expect(page).toHaveURL(/recruitment\/viewJobVacancy/);
  });
});
