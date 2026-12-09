import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class SearchPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openRepositorySearch(query: string): Promise<void> {
    const params = new URLSearchParams({ q: query, type: "repositories" });
    await this.navigate(`/search?${params.toString()}`);
  }

  repositoryResult(fullName: string): Locator {
    return this.page.getByRole("main").getByRole("link", { name: fullName, exact: true }).first();
  }

  async openRepository(fullName: string): Promise<void> {
    await this.repositoryResult(fullName).click();
  }
}
