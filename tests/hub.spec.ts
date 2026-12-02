import { expect, test } from '@playwright/test';

test('presents available studios and upcoming studio lines', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Escolha o seu');
  await expect(page.getByRole('link', { name: /Entrar no Studio/ })).toHaveAttribute('href', '/medical');
  await expect(page.getByText('120 especialidades · modo social')).toBeVisible();
  await expect(page.getByText('Em preparação', { exact: true })).toHaveCount(2);
  await expect(page.getByRole('link', { name: /Abrir o sistema/ })).toHaveAttribute('href', '/sistemas/agenda-contratos');

  await page.getByRole('link', { name: /Entrar no Studio/ }).click();
  await expect(page).toHaveURL(/\/medical$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu próximo site de saúde');
});

test('explores catalog areas from the hub and opens the filtered medical studio', async ({ page }) => {
  await page.goto('/');
  const areaChoices = page.getByRole('group', { name: 'Escolher área de atuação' });
  await expect(areaChoices.getByRole('button')).toHaveCount(15);
  await areaChoices.getByRole('button', { name: /Saúde mental/ }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'Saúde mental', exact: true })).toBeVisible();

  const catalogLink = page.getByRole('link', { name: /Ver especialidades/ });
  await expect(catalogLink).toHaveAttribute('href', '/medical?area=saude-mental#especialidades');
  await catalogLink.click();
  await expect(page).toHaveURL(/\/medical\?area=saude-mental#especialidades$/);
  await expect(page.getByLabel('Filtrar especialidades por área').getByRole('button', { name: /Saúde mental/ })).toHaveAttribute('aria-pressed', 'true');
});

test('offers the business studio and switches the catalog segment', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Abrir o Business Studio/ })).toHaveAttribute('href', '/business');

  const segmentToggle = page.getByRole('group', { name: 'Escolher segmento do catálogo' });
  await segmentToggle.getByRole('button', { name: /Negócios/ }).click();
  await expect(page.getByRole('group', { name: 'Escolher área de atuação' }).getByRole('button')).toHaveCount(12);
  await expect(page.getByRole('button', { name: /Gastronomia/ })).toBeVisible();

  await page.getByRole('link', { name: /Abrir o Business Studio/ }).click();
  await expect(page).toHaveURL(/\/business$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('negócio merece um site');
});

test('reviews a saved project and opens the missing SEO check in the editor', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible({ timeout: 20000 });
  await page.getByLabel('WhatsApp', { exact: true }).fill('+55 (11) 99999-1234');
  await page.getByRole('tab', { name: 'SEO' }).click();
  await page.getByLabel('Título para busca').fill('');
  await page.getByLabel('Descrição para busca').fill('');
  await expect(page.getByText('Salvo no navegador')).toBeVisible();

  await page.goto('/');
  await page.getByRole('button', { name: 'Ver revisão' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Quase pronto', { exact: true })).toBeVisible();
  await dialog.getByRole('link', { name: /Ajustar SEO/ }).click();

  await expect(page).toHaveURL(/\/editor\/[^/]+\?aba=seo$/);
  await expect(page.getByRole('tab', { name: 'SEO' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByLabel('Título para busca')).toBeVisible();
});

test('closes the project review with Escape', async ({ page }) => {
  await page.goto('/editor/novo?template=clinical&especialidade=oftalmologia');
  await expect(page.getByLabel('Nome do profissional')).toBeVisible({ timeout: 20000 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ver revisão' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});
