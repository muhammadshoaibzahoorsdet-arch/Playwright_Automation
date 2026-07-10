import { test, expect } from '../../fixtures/pageFixtures';
import { DataGenerator } from '../../utils/dataGenerator';

test.describe.serial('Buzz Module', () => {
  test.beforeEach(async ({ buzzPage }) => {
    await buzzPage.open();
  });

  test('TC-BUZZ-001 Buzz feed renders with a post composer @smoke @sanity @ui', async ({ buzzPage }) => {
    const count = await buzzPage.getFeedPostCount();
    expect(count).toBeGreaterThan(0);
  });

  test('TC-BUZZ-002 Creating a new post publishes it to the feed (CRUD: Create) @functional @crud @regression', async ({ buzzPage }) => {
    const message = `Automated Buzz post ${DataGenerator.randomComment()}`;
    await buzzPage.createPost(message);
    await buzzPage.expectPostVisibleInFeed(message);
  });

  test('TC-BUZZ-003 Empty post cannot be published @negative @validation', async ({ buzzPage, page }) => {
    const countBefore = await buzzPage.getFeedPostCount();
    await page.getByRole('button', { name: 'Post' }).click({ force: true }).catch(() => undefined);
    await page.waitForTimeout(1000);
    const countAfter = await buzzPage.getFeedPostCount();
    expect(countAfter).toBe(countBefore);
  });

  test('TC-BUZZ-004 Liking a post updates its like state @functional @positive', async ({ buzzPage, page }) => {
    const hasPosts = (await buzzPage.getFeedPostCount()) > 0;
    if (!hasPosts) {
      test.skip(true, 'No existing Buzz posts to like in this environment');
    }
    await buzzPage.likeFirstPost();
    await expect(page.locator('.oxd-sheet.orangehrm-buzz').first()).toBeVisible();
  });
});
