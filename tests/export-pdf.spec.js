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

  test('exportação recebe a seção do currículo e o nome de arquivo corretos', async ({ page }) => {
    await page.goto('./index.html');

    // espião que registra os argumentos reais, em vez de descartá-los
    await page.evaluate(() => {
      window._chamada = {};
      window.html2pdf = () => ({
        set: (opt) => { window._chamada.opt = opt; return {
          from: (el) => { window._chamada.testid = el && el.dataset ? el.dataset.testid : null; return {
            save: () => { window._chamada.salvou = true; }
          }; }
        }; }
      });
    });

    await page.locator('[data-testid="export-pdf-button"]').click();

    const chamada = await page.evaluate(() => window._chamada);
    expect(chamada.salvou).toBe(true);
    expect(chamada.testid).toBe('section-cv');
    expect(chamada.opt.filename).toMatch(/\.pdf$/);
  });

  // Este é o teste que pega o PDF em branco: roda o html2pdf de verdade e
  // mede quanta tinta escura sobrou na página renderizada.
  test('PDF gerado não pode sair em branco (texto claro sobre fundo branco)', async ({ page }) => {
    await page.goto('./index.html');

    const tinta = await page.evaluate(async () => {
      const cv = document.querySelector('[data-testid="section-cv"]');
      cv.classList.add('pdf-export');
      const canvas = await window.html2pdf()
        .set({ html2canvas: { scale: 1, backgroundColor: '#ffffff' } })
        .from(cv).toCanvas().get('canvas');
      cv.classList.remove('pdf-export');

      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      let escuros = 0;
      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        if (lum < 128) escuros++;
      }
      return (100 * escuros) / (data.length / 4);
    });

    // medido: ~0,25% com o bug (só o título violeta aparecia) e ~3,2% corrigido
    expect(tinta).toBeGreaterThan(1);
  });

  test('tema de impressão é removido depois da exportação', async ({ page }) => {
    await page.goto('./index.html');

    await page.evaluate(() => {
      window.html2pdf = () => ({ set: () => ({ from: () => ({ save: async () => {} }) }) });
    });

    await page.locator('[data-testid="export-pdf-button"]').click();

    await expect(page.locator('[data-testid="section-cv"]')).not.toHaveClass(/pdf-export/);
    await expect(page.locator('[data-testid="export-pdf-button"]')).toBeEnabled();
  });
});