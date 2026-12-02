import { expect, test, type Locator, type Page } from '@playwright/test';

const editorUrl = '/editor/novo?template=editorial&especialidade=cardiologia';
const previewFrame = (page: Page) => page.frameLocator('iframe[title="Prévia ao vivo do site médico"]');

async function expectDocumentFits(html: Locator, expectedWidth: number) {
  const metrics = await html.evaluate((element) => {
    const site = document.querySelector<HTMLElement>('.generated-site')!;
    return {
      viewportWidth: element.clientWidth,
      documentScrollWidth: element.scrollWidth,
      bodyClientWidth: document.body.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      siteClientWidth: site.clientWidth,
      siteScrollWidth: site.scrollWidth,
    };
  });

  expect(metrics.viewportWidth).toBe(expectedWidth);
  expect(metrics.documentScrollWidth).toBeLessThanOrEqual(expectedWidth);
  expect(metrics.bodyScrollWidth).toBeLessThanOrEqual(metrics.bodyClientWidth);
  expect(metrics.siteScrollWidth).toBeLessThanOrEqual(metrics.siteClientWidth);
}

test('standalone mobile navigation is a keyboard-operable native disclosure', async ({ page, browser }) => {
  await page.goto(editorUrl);
  await page.getByLabel('WhatsApp', { exact: true }).fill('(11) 99999-1234');
  await expect(previewFrame(page).locator('.gs-hero__actions .gs-button').first()).toHaveAttribute('href', /^https:\/\/wa\.me\/5511999991234/);
  const source = await page.locator('iframe[title="Prévia ao vivo do site médico"]').getAttribute('srcdoc');
  expect(source).not.toBeNull();

  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 900, height: 900 } });
  const standalone = await context.newPage();
  await standalone.setContent(source!);

  const menu = standalone.locator('.gs-nav__menu');
  const summary = menu.locator('summary');
  await expect(summary).toBeVisible();
  await expect(summary).toHaveAccessibleName('Abrir menu de navegação');
  await expect(standalone.locator('.gs-nav__links')).toBeHidden();
  await expect(standalone.locator('.gs-nav__inner > .gs-nav__cta')).toBeHidden();

  await summary.focus();
  await standalone.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('open', '');
  await expect(menu.getByRole('navigation', { name: 'Navegação móvel' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Serviços', exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Sobre', exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Contato', exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Agendar uma conversa', exact: true })).toHaveAttribute('href', /^https:\/\/wa\.me\/5511999991234/);

  await summary.focus();
  await standalone.keyboard.press('Space');
  await expect(menu).not.toHaveAttribute('open', '');

  await standalone.setViewportSize({ width: 600, height: 844 });
  await summary.click();
  await expect(menu.getByRole('link', { name: 'Agendar uma conversa', exact: true })).toBeVisible();
  await summary.click();

  await standalone.setViewportSize({ width: 1024, height: 900 });
  await expect(menu).toBeHidden();
  await expect(standalone.locator('.gs-nav__links')).toBeVisible();
  await expect(standalone.locator('.gs-nav__inner > .gs-nav__cta')).toBeVisible();
  await context.close();
});

test('generated documents fit the 294px editor iframe and a 320px standalone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/editor/novo?template=editorial&especialidade=infectologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  await page.getByLabel('Nome da clínica ou marca').fill('W'.repeat(160));

  const iframe = page.locator('iframe[title="Prévia ao vivo do site médico"]');
  await expect.poll(() => iframe.evaluate((element) => element.clientWidth)).toBe(294);
  await expectDocumentFits(previewFrame(page).locator('html'), 294);

  const source = await iframe.getAttribute('srcdoc');
  expect(source).not.toBeNull();
  await page.setContent(source!);
  await expectDocumentFits(page.locator('html'), 320);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.gs-nav__menu summary')).toBeVisible();
});
