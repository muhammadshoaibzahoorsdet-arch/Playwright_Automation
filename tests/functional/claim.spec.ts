import { test, expect } from '../../fixtures/pageFixtures';
import { buildClaimRequest } from '../../data/claims';

test.describe.serial('Claim Module', () => {
  test('TC-CLAIM-001 My Claims page renders with a table @smoke @sanity @ui', async ({ claimPage }) => {
    await claimPage.openMyClaims();
  });

  test('TC-CLAIM-002 Assign Claim form validates required fields @regression @negative @validation', async ({ claimPage }) => {
    await claimPage.openAssignClaim();
    await claimPage.submitEmptyAssignForm();
    await claimPage.expectValidationErrors(1);
  });

  test('TC-CLAIM-003 Assign a new claim end-to-end (CRUD: Create) @functional @crud @regression', async ({ claimPage }) => {
    await claimPage.openAssignClaim();
    const claim = buildClaimRequest();
    await claimPage.assignClaim(claim);
    await claimPage.expectClaimCreatedToast();
  });

  test('TC-CLAIM-004 My Claims list reflects submitted claims @functional @regression', async ({ claimPage }) => {
    await claimPage.openAssignClaim();
    const claim = buildClaimRequest();
    await claimPage.assignClaim(claim);
    await claimPage.expectClaimCreatedToast();
    await claimPage.openMyClaims();
    const rowCount = await claimPage.getMyClaimsRowCount();
    expect(rowCount).toBeGreaterThan(0);
  });
});
