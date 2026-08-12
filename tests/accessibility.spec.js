const { test, expect } = require('@playwright/test');
const { injectAxe, checkA11y } = require('axe-playwright');

test.describe('Acessibilidade e UX', () => {
  test('página principal deve ter contraste aceitável e elementos acessíveis', async ({ page }) => {
    await page.goto('./index.html');

    await injectAxe(page);
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true },
      rules: {
        'color-contrast': { enabled: true },
        'label': { enabled: true },
        'link-name': { enabled: true },
        'image-alt': { enabled: true }
      }
    });

    await expect(page.locator('h1')).toHaveText(/Gregor Neetzow/i);
    await expect(page.locator('[data-testid="export-pdf-button"]')).toHaveAttribute('aria-label', /exportar currículo|exportar curriculo/i);
    await expect(page.locator('footer a')).toHaveCount(3);
    await expect(page.locator('[data-testid="main-content"]')).toBeVisible();
  });

  test('botão de exportar PDF deve acionar o gerador de PDF', async ({ page }) => {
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

    await expect(page.locator('[data-testid="export-pdf-button"]')).toBeVisible();
    await page.click('[data-testid="export-pdf-button"]');
    const saved = await page.evaluate(() => window._pdfSaved);
    await expect(saved).toBe(true);
  });
});