const { test, expect } = require('@playwright/test');

test.describe('Exportar currículo como PDF', () => {
  test('botão de exportar PDF dispara o gerador', async ({ page }) => {
    await page.goto('./index.html');

    await page.evaluate(() => {
      window._pdfSaved = false;
      window.html2pdf = () => ({
        set: () => ({
          from: () => ({
            save: () => { window._pdfSaved = true; }
          })
        })
      });
    });

    const exportButton = page.locator('[data-testid="export-pdf-button"]');
    await expect(exportButton).toBeVisible();
    await exportButton.click();

    const saved = await page.evaluate(() => window._pdfSaved);
    await expect(saved).toBe(true);
  });
});