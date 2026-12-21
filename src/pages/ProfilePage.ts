import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class ProfilePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openProfile(username: string): Promise<void> {
    await this.navigate(this.path(username));
  }

  profileHeading(name: string): Locator {
    return this.page.getByRole("heading", { name, exact: true });
  }
}
