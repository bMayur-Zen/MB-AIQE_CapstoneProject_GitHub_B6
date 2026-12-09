import type { Page } from "@playwright/test";

export class BasePage {
  constructor(protected readonly page: Page) {}

  protected path(...segments: string[]): string {
    return `/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`;
  }

  protected async navigate(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
  }
}
