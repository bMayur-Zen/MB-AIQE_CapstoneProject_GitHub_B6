import type { Page, TestInfo } from "@playwright/test";

export async function attachTestScreenshot(
  page: Page,
  testInfo: TestInfo,
): Promise<void> {
  if (testInfo.status === "skipped") {
    return;
  }

  const outcome = testInfo.status === "passed" ? "passed" : "failed";
  const screenshot = await page.screenshot({
    fullPage: true,
    animations: "disabled",
  });

  await testInfo.attach(`screenshot-${outcome}`, {
    body: screenshot,
    contentType: "image/png",
  });
}
