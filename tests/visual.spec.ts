import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const previews = [
  ['/', 'studio-hub'],
  ['/medical', 'medical-home'],
  ['/business', 'business-home'],
  ['/editor/novo?template=editorial&especialidade=dermatologia', 'editor'],
  ['/sistemas/agenda-contratos', 'commercial-overview'],
  ['/sistemas/agenda-contratos/agenda', 'commercial-agenda'],
  ['/sistemas/agenda-contratos/clientes', 'commercial-clients'],
  ['/sistemas/agenda-contratos/contratos', 'commercial-contracts'],
  ['/agendar', 'booking'],
  ['/contrato/demo-contract-1', 'contract-acceptance'],
] as const;

for (const [route, name] of previews) {
  test(`captures ${name} for visual review`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    if (name === 'editor') await expect(page.getByLabel('Nome do profissional')).toBeVisible();
    else await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: resolve('.research/visual', `${testInfo.project.name}-${name}.png`),
      fullPage: true,
      animations: 'disabled',
    });
  });
}

test('captures the project review dialog for visual review', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Ver revisão' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({
    path: resolve('.research/visual', `${testInfo.project.name}-studio-review.png`),
    fullPage: false,
    animations: 'disabled',
  });
});

test('captures the version history dialog for visual review', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  await page.getByRole('button', { name: 'Histórico de versões' }).click();
  const dialog = page.getByRole('dialog', { name: 'Versões do projeto' });
  await dialog.getByLabel('Nome da versão').fill('Antes da revisão visual');
  await dialog.getByRole('button', { name: 'Salvar versão', exact: true }).click();
  await expect(dialog.getByText('Antes da revisão visual', { exact: true })).toBeVisible();
  await page.screenshot({
    path: resolve('.research/visual', `${testInfo.project.name}-version-history.png`),
    fullPage: false,
    animations: 'disabled',
  });
});

test('captures a generated client website for visual review', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible();
  const projectId = new URL(page.url()).pathname.split('/').at(-1)!;
  await page.goto(`/preview/${projectId}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: resolve('.research/visual', `${testInfo.project.name}-preview.png`),
    fullPage: true,
    animations: 'disabled',
  });
});
