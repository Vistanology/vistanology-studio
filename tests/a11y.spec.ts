import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { publicRoutes } from '../src/lib/publicRoutes';

const routes = [...publicRoutes, '/sistemas/agenda-contratos', '/agendar', '/contrato/demo-contract-1'];

function auditA11y(page: Page) {
  return new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
}

for (const route of routes) {
  test(`WCAG 2.2 AA audit for ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    const results = await auditA11y(page);
    expect(results.violations).toEqual([]);
  });
}

test('WCAG 2.2 AA audit for the project review dialog', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Ver revisão' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await auditA11y(page);
  expect(results.violations).toEqual([]);
});

test('WCAG 2.2 AA audit for the social editor and its live preview', async ({ page }) => {
  await page.goto('/editor/novo?template=minimal&profissao=personal-trainer&modo=social');
  await expect(page.getByLabel('Modo de contato')).toBeVisible();
  const results = await auditA11y(page);
  expect(results.violations).toEqual([]);
});

test('WCAG 2.2 AA audit for the editor and its live preview', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  const results = await auditA11y(page);
  expect(results.violations).toEqual([]);
});

test('WCAG 2.2 AA audit for the version history dialog', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  await page.getByRole('button', { name: 'Histórico de versões' }).click();
  const dialog = page.getByRole('dialog', { name: 'Versões do projeto' });
  await dialog.getByLabel('Nome da versão').fill('Primeira versão');
  await dialog.getByRole('button', { name: 'Salvar versão', exact: true }).click();
  await expect(dialog.getByText('Primeira versão', { exact: true })).toBeVisible();
  const results = await auditA11y(page);
  expect(results.violations).toEqual([]);
});

test('WCAG 2.2 AA audit for the customized composition', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await page.getByRole('tab', { name: 'Aparência' }).click();
  await page.getByRole('button', { name: 'Centralizado', exact: true }).click();
  await page.getByRole('button', { name: 'Quadrado', exact: true }).click();
  await page.getByRole('button', { name: 'Lista editorial', exact: true }).click();
  await page.getByRole('checkbox', { name: /Cartão sobre a foto/ }).uncheck();

  const generated = page.frameLocator('iframe[title="Prévia ao vivo do site médico"]').locator('.generated-site');
  await expect(generated).toHaveClass(/gs-hero--center/);
  await expect(generated).toHaveClass(/gs-photo--square/);
  await expect(generated).toHaveClass(/gs-services--list/);
  await expect(page.frameLocator('iframe[title="Prévia ao vivo do site médico"]').locator('.gs-hero__badge')).toHaveCount(0);

  const results = await auditA11y(page);
  expect(results.violations).toEqual([]);
});
