import type { Locator, Page } from "@playwright/test";
import { env } from "../../config/env.js";
import { BasePage } from "./BasePage.js";

export class RepositoryPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openRepository(owner: string, name: string): Promise<void> {
    await this.navigate(this.path(owner, name));
  }

  async openRepositoryUrl(repositoryUrl: string): Promise<void> {
    const url = new URL(repositoryUrl);
    const configuredOrigin = new URL(env.githubBaseUrl).origin;

    if (url.origin !== configuredOrigin) {
      throw new Error("Repository URL must use the configured GitHub host.");
    }

    await this.navigate(repositoryUrl);
  }

  repositoryNameLink(name: string): Locator {
    return this.page.getByRole("main").getByRole("link", { name, exact: true }).last();
  }
}
