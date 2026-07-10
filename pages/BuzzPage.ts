import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';

export class BuzzPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    postTextarea: defineLocator('Buzz.postTextarea', {
      placeholder: "What's on your mind?",
      css: 'textarea',
    }),
    postButton: defineLocator('Buzz.post', {
      role: { name: 'button', options: { name: 'Post' } },
    }),
    feedPost: defineLocator('Buzz.feedPost', { css: '.oxd-sheet.orangehrm-buzz' }),
    likeButton: defineLocator('Buzz.like', {
      role: { name: 'button', options: { name: 'Like' } },
    }),
    commentInput: defineLocator('Buzz.commentInput', { placeholder: 'Write a comment' }),
    shareButton: defineLocator('Buzz.share', {
      role: { name: 'button', options: { name: 'Share' } },
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.BUZZ);
    await this.expectVisible(this.locators.postTextarea);
  }

  async createPost(text: string): Promise<void> {
    await this.fill(this.locators.postTextarea, text);
    await this.page.waitForTimeout(300);
    await this.click(this.locators.postButton);
  }

  async expectPostVisibleInFeed(text: string): Promise<void> {
    const post = this.page.locator('.oxd-sheet.orangehrm-buzz', { hasText: text });
    const appeared = await post
      .first()
      .waitFor({ state: 'visible', timeout: 10_000 })
      .then(() => true)
      .catch(() => false);
    if (appeared) return;

    await this.reload();
    await post.first().waitFor({ state: 'visible', timeout: 15_000 });
  }

  async likeFirstPost(): Promise<void> {
    await this.locate(this.locators.likeButton).then((l) => l.first().click());
  }

  async commentOnFirstPost(comment: string): Promise<void> {
    const input = await this.locate(this.locators.commentInput);
    await input.first().fill(comment);
    await this.page.keyboard.press('Enter');
  }

  async getFeedPostCount(): Promise<number> {
    const posts = this.page.locator('.oxd-sheet.orangehrm-buzz');
    await posts.first().waitFor({ state: 'attached', timeout: 8_000 }).catch(() => undefined);
    return posts.count();
  }
}
