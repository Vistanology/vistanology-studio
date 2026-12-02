import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const preview = (page: import('@playwright/test').Page) => page.frameLocator('iframe[title="Prévia ao vivo do site médico"]');

test('mobile navigation opens, navigates and closes accessibly', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'Mobile-specific interaction');
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Abrir menu' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('link', { name: 'Medical' }).click();
  await expect(page).toHaveURL(/#modelos$/);
  await expect(page.getByRole('heading', { name: 'Quatro bases. Infinitas possibilidades.' })).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('filters the expanded medical and social catalogs by area and search', async ({ page }) => {
  await page.goto('/medical');
  await expect(page.getByText('120 especialidades encontradas')).toBeVisible();
  await expect(page.getByText('80 profissões encontradas')).toBeVisible();
  await expect(page.locator('.specialty-preset')).toHaveCount(12);
  await page.getByRole('button', { name: /Mostrar mais especialidades/ }).click();
  await expect(page.locator('.specialty-preset')).toHaveCount(24);

  await page.getByLabel('Filtrar especialidades por área').getByRole('button', { name: /Mulher e maternidade/ }).click();
  await expect(page.locator('.specialty-preset')).toHaveCount(12);
  await page.getByLabel('Buscar especialidade').fill('mastologia');
  await expect(page.locator('.specialty-preset')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Mastologia/ })).toBeVisible();

  await expect(page.locator('.social-profession-card')).toHaveCount(12);
  await page.getByRole('button', { name: /Mostrar mais profissões/ }).click();
  await expect(page.locator('.social-profession-card')).toHaveCount(24);
  await page.getByLabel('Filtrar profissões por área').getByRole('button', { name: /Bem-estar e práticas integrativas/ }).click();
  await expect(page.locator('.social-profession-card')).toHaveCount(12);
  await page.getByLabel('Filtrar profissões por área').getByRole('button', { name: /^Todas/ }).click();
  await page.getByLabel('Buscar profissão').fill('sono infantil');
  await expect(page.locator('.social-profession-card')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Sono infantil', exact: true })).toBeVisible();
});

test('keeps long preset content inside the narrow live preview', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const preset of ['infectologia', 'coloproctologia', 'neuropsicologia']) {
    await page.goto(`/editor/novo?template=editorial&especialidade=${preset}`);
    await expect(page.getByLabel('Nome do profissional')).toBeVisible();
    const fits = await preview(page).locator('.gs-hero__copy').evaluate((element) => {
      const shell = element.closest('.gs-shell')!.getBoundingClientRect();
      const copy = element.getBoundingClientRect();
      return copy.left >= shell.left - 1 && copy.right <= shell.right + 1;
    });
    expect(fits, preset).toBe(true);
  }
});

test('edits content with a live preview and persists it after reload', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=ginecologia');
  await expect(page.getByLabel('Nome do profissional')).toHaveValue('Dra. Lívia Prado');
  await page.getByLabel('Nome do profissional').fill('Dra. Ana Ribeiro');
  await page.getByLabel('Título principal').fill('Cuidado completo para cada fase da sua vida.');
  await page.getByLabel('WhatsApp', { exact: true }).fill('+55 (11) 99999-1234');
  await expect(preview(page).getByRole('heading', { level: 1 })).toContainText('Cuidado completo para cada fase da sua vida.');
  await expect(preview(page).locator('.gs-contact')).toContainText('+55 (11) 99999-1234');
  await expect(preview(page).locator('.gs-contact a[href^="https://wa.me/5511999991234"]').first()).toBeVisible();
  await expect(page.getByText('Salvo no navegador')).toHaveText('Salvo no navegador');

  await page.reload();
  await expect(page.getByLabel('Nome do profissional')).toHaveValue('Dra. Ana Ribeiro');
  await expect(page.getByLabel('Título principal')).toHaveValue('Cuidado completo para cada fase da sua vida.');
});

test('preserves live preview scroll and open FAQs while editing', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  const frame = page.locator('iframe[title="Prévia ao vivo do site médico"]');
  await expect(preview(page).locator('.gs-hero')).toBeVisible();
  await frame.evaluate((element) => element.contentWindow?.scrollTo(0, 1200));
  await expect.poll(() => frame.evaluate((element) => element.contentWindow?.scrollY ?? 0)).toBeGreaterThan(1000);

  const secondFaq = preview(page).locator('.gs-faq__item').nth(1);
  const openedQuestion = await secondFaq.locator('summary').innerText();
  await secondFaq.locator('summary').click();
  await expect(secondFaq).toHaveAttribute('open', '');

  await page.getByLabel('Nome do profissional').fill('Dra. Ana Ribeiro');
  await expect(preview(page).locator('.gs-hero__badge')).toContainText('Dra. Ana Ribeiro');
  await expect.poll(() => frame.evaluate((element) => element.contentWindow?.scrollY ?? 0)).toBeGreaterThan(1000);
  await expect(preview(page).locator('.gs-faq__item[open]')).toHaveCount(1);

  await page.getByRole('button', { name: 'Mover pergunta 1 para baixo' }).click();
  await expect(preview(page).locator('.gs-faq__item').filter({ hasText: openedQuestion })).toHaveAttribute('open', '');
  await expect(preview(page).locator('.gs-faq__item[open]')).toHaveCount(1);
});

test('supports keyboard navigation and linked editor tabpanels', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  for (const tab of await tabs.all()) {
    const controls = await tab.getAttribute('aria-controls');
    expect(controls).toBeTruthy();
    await expect(page.locator(`#${controls}`)).toHaveCount(1);
  }

  const contentTab = page.getByRole('tab', { name: 'Conteúdo' });
  await contentTab.focus();
  await page.keyboard.press('ArrowRight');

  const appearanceTab = page.getByRole('tab', { name: 'Aparência' });
  await expect(appearanceTab).toBeFocused();
  await expect(appearanceTab).toHaveAttribute('aria-selected', 'true');
  await expect(appearanceTab).toHaveAttribute('aria-controls', 'editor-panel-appearance');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('id', 'editor-panel-appearance');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'editor-tab-appearance');

  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'SEO' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(contentTab).toBeFocused();
});

test('saves, restores and deletes local project versions safely', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  const originalTitle = await page.getByLabel('Título principal').inputValue();
  const historyButton = page.getByRole('button', { name: 'Histórico de versões' });
  await historyButton.click();
  const dialog = page.getByRole('dialog', { name: 'Versões do projeto' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Nome da versão').fill('Antes da revisão');
  await dialog.getByRole('button', { name: 'Salvar versão', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('Antes da revisão salva');
  await expect(dialog.getByText('Antes da revisão', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Fechar histórico de versões' }).click();
  await expect(historyButton).toBeFocused();

  await page.getByLabel('Título principal').fill('Novo título após a revisão.');
  await historyButton.click();
  const restoreButton = dialog.getByRole('button', { name: 'Restaurar Antes da revisão' });
  await restoreButton.click();
  await expect(dialog.getByRole('button', { name: 'Confirmar restauração' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(restoreButton).toBeFocused();
  await restoreButton.click();
  await expect(dialog.getByText('O estado atual será salvo antes.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirmar restauração' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(historyButton).toBeFocused();
  await expect(page.getByLabel('Título principal')).toHaveValue(originalTitle);

  await historyButton.click();
  await expect(dialog.getByText('Antes de restaurar', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Excluir Antes da revisão' }).click();
  await expect(dialog.getByText('Esta ação não pode ser desfeita.')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Confirmar exclusão' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Confirmar exclusão' }).click();
  await expect(dialog.getByText('Antes da revisão', { exact: true })).toHaveCount(0);
});

test('applies specialty suggestions while preserving the professional name', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=dermatologia');
  await page.getByLabel('Nome do profissional').fill('Dra. Ana Ribeiro');
  await page.getByLabel('Especialidade').fill('Neurologia');
  await page.getByRole('button', { name: /Aplicar sugestões de Neurologia/ }).click();
  await expect(preview(page).getByRole('heading', { level: 1 })).toContainText('Entender o cérebro é começar pelo olhar.');
  await expect(preview(page).locator('.gs-hero__badge')).toContainText('Dra. Ana Ribeiro');
  await expect(preview(page).locator('.gs-service').first()).toContainText('Consulta neurológica');
});

test('changes templates, toggles sections and previews responsive widths', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await page.getByRole('tab', { name: 'Aparência' }).click();
  await page.getByRole('button', { name: /^Clínica\b/ }).click();
  await expect(preview(page).locator('.generated-site')).toHaveClass(/generated-site--clinical/);
  await expect(preview(page).locator('.generated-site')).toHaveClass(/gs-photo--rounded/);

  await page.getByRole('tab', { name: 'Seções' }).click();
  await page.getByText('Serviços', { exact: true }).click();
  await expect(page.getByRole('checkbox', { name: /Serviços/ })).not.toBeChecked();
  await expect(preview(page).locator('#servicos')).toHaveCount(0);

  await page.getByRole('button', { name: 'Prévia mobile' }).click();
  await expect(page.locator('.editor-preview__frame')).toHaveClass(/editor-preview__frame--mobile/);
  await expect.poll(() => page.locator('.editor-preview__frame').evaluate((element) => element.getBoundingClientRect().width)).toBeLessThanOrEqual(390);
  await expect.poll(() => page.locator('iframe[title="Prévia ao vivo do site médico"]').evaluate((element) => element.clientHeight)).toBeGreaterThanOrEqual(500);
});

test('customizes composition and persists it in preview and exports', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await page.getByRole('tab', { name: 'Aparência' }).click();
  await page.getByRole('button', { name: 'Centralizado', exact: true }).click();
  await page.getByRole('button', { name: 'Quadrado', exact: true }).click();
  await page.getByRole('button', { name: 'Lista editorial', exact: true }).click();
  await page.getByRole('checkbox', { name: /Cartão sobre a foto/ }).uncheck();

  const generated = preview(page).locator('.generated-site');
  await expect(generated).toHaveClass(/gs-hero--center/);
  await expect(generated).toHaveClass(/gs-photo--square/);
  await expect(generated).toHaveClass(/gs-services--list/);
  await expect(preview(page).locator('.gs-hero__badge')).toHaveCount(0);
  await expect(page.getByText('Salvo no navegador')).toBeVisible();

  await page.reload();
  await page.getByRole('tab', { name: 'Aparência' }).click();
  await expect(page.getByRole('button', { name: 'Centralizado', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Quadrado', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Lista editorial', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: /Cartão sobre a foto/ })).not.toBeChecked();

  await page.locator('.export-menu summary').click();
  const htmlDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Site em HTML/ }).click();
  const html = await readFile((await (await htmlDownloadPromise).path())!, 'utf8');
  expect(html).toContain('gs-hero--center');
  expect(html).toContain('gs-photo--square');
  expect(html).toContain('gs-services--list');
  expect(html).not.toContain('<div class="gs-hero__badge">');

  const jsonDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Projeto editável/ }).click();
  const exportedProject = JSON.parse(await readFile((await (await jsonDownloadPromise).path())!, 'utf8'));
  expect(exportedProject.appearance).toEqual({ heroLayout: 'center', photoShape: 'square', serviceStyle: 'list', showHeroBadge: false });
});

test('optimizes an uploaded portrait locally', async ({ page }) => {
  await page.goto('/editor/novo?template=editorial&especialidade=cardiologia');
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles(resolve('public/images/photos/cardiologist.jpg'));
  await expect(page.locator('.editor-photo img')).toHaveAttribute('src', /^data:image\/webp;base64,/);
  await expect(preview(page).locator('.gs-hero__photo')).toHaveAttribute('src', /^data:image\/webp;base64,/);
});

test('exports standalone HTML and editable JSON, then imports the project', async ({ page }) => {
  await page.goto('/editor/novo?template=minimal&especialidade=nutricao');
  await page.getByLabel('Nome do profissional').fill('Dra. Paula Mendes');
  await page.locator('.export-menu summary').click();

  const htmlDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Site em HTML/ }).click();
  const htmlDownload = await htmlDownloadPromise;
  expect(htmlDownload.suggestedFilename()).toMatch(/\.html$/);
  const htmlPath = await htmlDownload.path();
  const html = await readFile(htmlPath!, 'utf8');
  expect(html).toContain('data:image/');
  expect(html).not.toContain('/images/photos/');
  expect(html).toContain('Uma relação mais leve com a alimentação.');

  const jsonDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Projeto editável/ }).click();
  const jsonDownload = await jsonDownloadPromise;
  expect(jsonDownload.suggestedFilename()).toMatch(/\.json$/);
  const jsonPath = await jsonDownload.path();
  expect(JSON.parse(await readFile(jsonPath!, 'utf8')).templateId).toBe('minimal');

  await page.goto('/');
  await page.locator('input[type="file"][accept*="json"]').setInputFiles(jsonPath!);
  await expect(page).toHaveURL(/\/editor\/[^/]+$/);
  await expect(page.getByLabel('Nome do projeto')).toHaveValue('Novo site — Nutrição (importado)');
  await expect(page.getByLabel('Nome do profissional')).toHaveValue('Dra. Paula Mendes');
});

test('configures SEO metadata and downloads a social card', async ({ page }) => {
  await page.goto('/editor/novo?template=clinical&especialidade=oftalmologia');
  await page.getByRole('tab', { name: 'SEO' }).click();
  await page.getByLabel('Título para busca').fill('Dra. Marina Lima — Oftalmologia em São Paulo');
  await page.getByLabel('Descrição para busca').fill('Atendimento oftalmológico com avaliação completa, informação clara e acompanhamento preventivo para cada fase da vida.');
  await page.getByLabel('URL pública do site').fill('https://www.irisoftalmologia.com.br/');

  expect(await preview(page).locator('head title').textContent()).toBe('Dra. Marina Lima — Oftalmologia em São Paulo');
  await expect(preview(page).locator('meta[name="description"]')).toHaveAttribute('content', 'Atendimento oftalmológico com avaliação completa, informação clara e acompanhamento preventivo para cada fase da vida.');
  await expect(preview(page).locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.irisoftalmologia.com.br/');
  expect(await preview(page).locator('script[type="application/ld+json"]').textContent()).toContain('MedicalBusiness');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar cartão social' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/-compartilhamento\.png$/);
  const image = await readFile((await download.path())!);
  expect(image.subarray(1, 4).toString()).toBe('PNG');
});

test('creates, persists and exports a WhatsApp and Instagram site', async ({ page }) => {
  await page.goto('/medical');
  await page.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Personal trainer', exact: true }) }).click();
  await expect(page).toHaveURL(/\/editor\/[^/]+$/);
  await expect(page.getByLabel('Profissão ou especialidade')).toHaveValue('Personal trainer', { timeout: 20000 });
  await expect(page.getByLabel('Modo de contato')).toHaveValue('social');
  await expect(page.getByLabel('Telefone', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('E-mail', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Endereço', { exact: true })).toHaveCount(0);

  await page.getByLabel('Nome do profissional').fill('Ana Ribeiro');
  await page.getByLabel('Nome da clínica ou marca').fill('');
  await page.getByLabel('Modo de contato').selectOption('complete');
  await page.getByLabel('Telefone', { exact: true }).fill('+55 (11) 3333-1234');
  await page.getByLabel('E-mail', { exact: true }).fill('contato@exemplo.com');
  await page.getByLabel('Endereço', { exact: true }).fill('Rua Exemplo, 10');
  await page.getByLabel('Modo de contato').selectOption('social');
  await page.getByLabel('WhatsApp', { exact: true }).fill('(11) 99999-1234');
  await page.getByLabel('Instagram', { exact: true }).fill('@ana.exemplo');

  await expect(preview(page).locator('.gs-contact a[href^="https://wa.me/5511999991234"]').first()).toBeVisible();
  await expect(preview(page).locator('.gs-contact')).not.toContainText('Rua Exemplo');
  await expect(preview(page).locator('.gs-contact')).not.toContainText('contato@exemplo.com');
  await expect(preview(page).locator('.gs-contact')).not.toContainText('+55 (11) 3333-1234');
  await expect(preview(page).locator('.gs-brand')).toContainText('Ana Ribeiro');
  await expect(page.getByText('Salvo no navegador')).toHaveText('Salvo no navegador');

  await page.getByLabel('WhatsApp', { exact: true }).fill('');
  await expect(preview(page).locator('.gs-floating-contact')).toHaveClass(/gs-floating-contact--instagram/);
  await expect(preview(page).locator('.gs-hero__actions a').first()).toHaveAttribute('href', 'https://www.instagram.com/ana.exemplo/');

  await page.reload();
  await expect(page.getByLabel('Nome do profissional')).toHaveValue('Ana Ribeiro');
  await expect(page.getByLabel('Instagram', { exact: true })).toHaveValue('@ana.exemplo');
  await expect(page.getByLabel('Modo de contato')).toHaveValue('social');

  await page.locator('.export-menu summary').click();
  const htmlDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Site em HTML/ }).click();
  const htmlDownload = await htmlDownloadPromise;
  const html = await readFile((await htmlDownload.path())!, 'utf8');
  expect(html).toContain('"@type":"ProfessionalService"');
  expect(html).toContain('https://www.instagram.com/ana.exemplo/');
  expect(html).not.toContain('Rua Exemplo');
  expect(html).not.toContain('contato@exemplo.com');

  const jsonDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Projeto editável/ }).click();
  const jsonDownload = await jsonDownloadPromise;
  const exportedProject = JSON.parse(await readFile((await jsonDownload.path())!, 'utf8'));
  expect(exportedProject.version).toBe(5);
  expect(exportedProject.contactMode).toBe('social');
  expect(exportedProject.segment).toBe('health');
});

test('reports an invalid imported project without losing the library', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: 'projeto-invalido.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1}'),
  });
  await expect(page.getByRole('alert')).toContainText('não é um projeto válido');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Escolha o seu');
});
