import { expect, test, type Page } from '@playwright/test';
import { createDemoCommercialData } from '../src/data/commercial';

const storageKey = 'vistanology-commercial-v1';

async function seedCommercialData(page: Page, now = new Date()) {
  await page.addInitScript(({ key, data }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data));
  }, { key: storageKey, data: createDemoCommercialData(now) });
}

const commercialRoutes = [
  ['/sistemas/agenda-contratos', /^(Bom dia|Boa tarde|Boa noite), Vistanology/],
  ['/sistemas/agenda-contratos/agenda', /Agenda de reuniões/],
  ['/sistemas/agenda-contratos/clientes', /^Clientes$/],
  ['/sistemas/agenda-contratos/contratos', /^Contratos$/],
  ['/sistemas/agenda-contratos/modelos', /Modelos de contrato/],
  ['/agendar', /Um bom projeto começa/],
  ['/contrato/demo-contract-1', /Clareza antes/],
] as const;

for (const [route, heading] of commercialRoutes) {
  test(`renders ${route} without runtime errors or horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(heading);
    await expect(page.locator('main')).toHaveCount(1);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width + 1);
    expect(errors).toEqual([]);
  });
}

test('creates a client and persists it after reload', async ({ page }) => {
  await page.goto('/sistemas/agenda-contratos/clientes');
  await page.getByRole('button', { name: 'Novo cliente' }).click();
  await page.getByLabel('Nome completo').fill('Ana Exemplo');
  await page.getByLabel('Empresa').fill('Estúdio Exemplo');
  await page.getByLabel('E-mail').fill('ana@exemplo.com');
  await page.getByLabel('Observações').fill('Contato fictício para validação.');
  await page.getByRole('button', { name: 'Salvar cliente' }).click();
  await expect(page.getByRole('heading', { name: 'Ana Exemplo' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Ana Exemplo' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.clients.some((client: { email: string }) => client.email === 'ana@exemplo.com')).toBe(true);
});

test('schedules a meeting and keeps it in the selected day', async ({ page }) => {
  await page.goto('/sistemas/agenda-contratos/agenda');
  await expect(page.locator('.commercial-week button.is-today')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Nova reunião' }).click();
  await page.getByLabel('Título da reunião').fill('Reunião de validação');
  await page.getByLabel('Nome do contato').fill('Ana Exemplo');
  await page.getByLabel('E-mail').fill('ana@exemplo.com');
  await page.getByRole('button', { name: 'Salvar reunião' }).click();
  await expect(page.getByRole('heading', { name: 'Reunião de validação' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Reunião de validação' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.meetings.at(-1).title).toBe('Reunião de validação');
});

test('sends a draft contract and updates its status', async ({ page }) => {
  await page.goto('/sistemas/agenda-contratos/contratos');
  const card = page.locator('.commercial-contract-card').filter({ hasText: 'Criação de site institucional' });
  await card.getByRole('button', { name: 'Abrir documento' }).click();
  await page.getByRole('button', { name: 'Marcar como enviado' }).click();
  await expect(page.getByRole('link', { name: 'Abrir aceite' })).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.contracts.find((contract: { id: string }) => contract.id === 'demo-contract-3').status).toBe('sent');
});

test('completes a public booking and creates a pending lead locally', async ({ page }) => {
  await page.goto('/agendar');
  await page.getByRole('button', { name: /Diagnóstico inicial/ }).click();
  await page.getByRole('button', { name: 'Escolher horário' }).click();
  await page.locator('.booking-date').last().click();
  await page.locator('.booking-time:not([disabled])').first().click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Nome completo').fill('Ana Exemplo');
  await page.getByLabel('E-mail').fill('ana.agendamento@exemplo.com');
  await page.getByLabel(/O que você gostaria/).fill('Quero entender o próximo passo.');
  await page.getByRole('button', { name: 'Solicitar horário' }).click();
  await expect(page.getByRole('heading', { name: 'Solicitação recebida.' })).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.clients.some((client: { email: string }) => client.email === 'ana.agendamento@exemplo.com')).toBe(true);
  expect(stored.meetings.some((meeting: { email: string; status: string }) => meeting.email === 'ana.agendamento@exemplo.com' && meeting.status === 'pending')).toBe(true);
});

test('accepts a sent contract and records the acceptance details', async ({ page }) => {
  await page.goto('/contrato/demo-contract-1');
  await page.getByLabel('Nome completo').fill('Marina Costa');
  await page.getByLabel('E-mail cadastrado').fill('marina@exemplo.com');
  await page.getByRole('checkbox', { name: /Li e concordo/ }).check();
  await page.getByRole('button', { name: 'Aceitar contrato' }).click();
  await expect(page.getByRole('heading', { name: 'Aceite concluído.' })).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.contracts.find((contract: { id: string }) => contract.id === 'demo-contract-1')).toMatchObject({
    status: 'accepted',
    acceptedBy: 'Marina Costa',
    acceptanceEmail: 'marina@exemplo.com',
  });
});

test('opens the matching contract filter from the overview pipeline', async ({ page }) => {
  await page.goto('/sistemas/agenda-contratos');
  await page.locator('.commercial-pipeline > button').filter({ hasText: 'Rascunho' }).click();
  await expect(page).toHaveURL(/\/contratos\?status=draft$/);
  await expect(page.locator('.commercial-contract-card')).toHaveCount(1);
  await expect(page.locator('.commercial-contract-card')).toContainText('Criação de site institucional');
});

test('uses compact contract cards instead of a horizontal table on mobile', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'Mobile-specific presentation');
  await page.goto('/sistemas/agenda-contratos');
  await expect(page.locator('.commercial-recent-contracts .commercial-table-wrap')).toBeHidden();
  await expect(page.locator('.commercial-compact-contracts article')).toHaveCount(4);
  await expect(page.locator('.commercial-compact-contracts').getByRole('button', { name: 'Abrir documento' }).first()).toBeVisible();
});

test('opens and navigates the commercial menu on mobile', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'Mobile-specific interaction');
  await page.goto('/sistemas/agenda-contratos');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(page.locator('.commercial-shell')).toHaveClass(/is-menu-open/);
  await page.locator('.commercial-sidebar').getByRole('link', { name: 'Clientes' }).click();
  await expect(page).toHaveURL(/\/clientes$/);
  await expect(page.locator('.commercial-shell')).not.toHaveClass(/is-menu-open/);
  await expect(page.getByRole('heading', { level: 1, name: 'Clientes' })).toBeVisible();
});

test('shows an expired state instead of an acceptance form', async ({ page }) => {
  await seedCommercialData(page);
  await page.goto('/contrato/demo-contract-1');
  await page.evaluate(() => {
    const key = 'vistanology-commercial-v1';
    const data = JSON.parse(localStorage.getItem(key) ?? '{}');
    data.contracts.find((contract: { id: string }) => contract.id === 'demo-contract-1').validUntil = '2000-01-01';
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();

  await expect(page.getByText('Contrato expirado', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Aceitar contrato' })).toHaveCount(0);
  const status = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}').contracts[0].status);
  expect(status).toBe('sent');
});

test('rechecks contract expiry against fresh storage on submission', async ({ page }) => {
  await seedCommercialData(page);
  await page.goto('/contrato/demo-contract-1');
  await page.getByLabel('Nome completo').fill('Marina Costa');
  await page.getByLabel('E-mail cadastrado').fill('marina@exemplo.com');
  await page.getByRole('checkbox', { name: /Li e concordo/ }).check();
  await page.evaluate(() => {
    const key = 'vistanology-commercial-v1';
    const data = JSON.parse(localStorage.getItem(key) ?? '{}');
    data.contracts.find((contract: { id: string }) => contract.id === 'demo-contract-1').validUntil = '2000-01-01';
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.getByRole('button', { name: 'Aceitar contrato' }).click();

  await expect(page.getByText('Contrato expirado', { exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('O prazo de aceite expirou');
  const contract = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}').contracts[0]);
  expect(contract.status).toBe('sent');
  expect(contract.acceptedAt).toBeUndefined();
});

test('does not reuse a deleted contract number suffix', async ({ page }) => {
  await page.goto('/sistemas/agenda-contratos/contratos');
  const card = page.locator('.commercial-contract-card').filter({ hasText: 'Parceria de indicações' });
  page.once('dialog', (dialog) => dialog.accept());
  await card.getByRole('button', { name: 'Excluir Parceria de indicações' }).click();
  await expect(card).toHaveCount(0);

  await page.getByRole('button', { name: 'Novo contrato' }).click();
  await page.getByLabel('Nome do contratante').fill('Cliente Fictício');
  await page.getByLabel('Título do documento').fill('Contrato de regressão');
  await page.getByLabel('Valor (R$)').fill('1000');
  await page.getByRole('button', { name: 'Salvar contrato' }).click();
  await expect(page.getByRole('heading', { name: 'Contrato de regressão' })).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  const prefix = stored.contracts[0].number.match(/^VST-\d{4}-/)[0];
  expect(stored.contracts).toHaveLength(4);
  expect(stored.contracts.find((contract: { title: string }) => contract.title === 'Contrato de regressão').number).toBe(`${prefix}005`);
});

test('counts only future pending or confirmed meetings on the overview', async ({ page }) => {
  await seedCommercialData(page);
  await page.goto('/sistemas/agenda-contratos');
  await page.evaluate(() => {
    const key = 'vistanology-commercial-v1';
    const data = JSON.parse(localStorage.getItem(key) ?? '{}');
    const keyFor = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const base = data.meetings[0];
    data.meetings = [
      { ...base, id: 'past-today', title: 'Encontro passado', date: keyFor(today), time: '00:00', status: 'confirmed' },
      { ...base, id: 'completed', title: 'Encontro concluído', date: keyFor(tomorrow), time: '09:00', status: 'completed' },
      { ...base, id: 'cancelled', title: 'Encontro cancelado', date: keyFor(tomorrow), time: '10:00', status: 'cancelled' },
      { ...base, id: 'upcoming', title: 'Encontro futuro', date: keyFor(tomorrow), time: '11:00', status: 'pending' },
    ];
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();

  await expect(page.locator('.commercial-metrics article').filter({ hasText: 'Próximas reuniões' }).locator('strong')).toHaveText('1');
  await expect(page.locator('.commercial-agenda-list article')).toHaveCount(1);
  await expect(page.locator('.commercial-agenda-list')).toContainText('Encontro futuro');
  await expect(page.locator('.commercial-agenda-list')).not.toContainText('Encontro passado');
  await expect(page.locator('.commercial-agenda-list')).not.toContainText('Encontro concluído');
  await expect(page.locator('.commercial-agenda-list')).not.toContainText('Encontro cancelado');
});

test('disables past booking slots and revalidates a selected slot on submit', async ({ page }) => {
  await seedCommercialData(page, new Date(2026, 10, 30, 12, 0));
  await page.clock.install({ time: new Date(2026, 10, 30, 12, 0) });
  await page.goto('/agendar');
  await page.getByRole('button', { name: /Diagnóstico inicial/ }).click();
  await page.getByRole('button', { name: 'Escolher horário' }).click();
  await page.locator('.booking-date').first().click();

  await expect(page.getByRole('button', { name: '09:00' })).toBeDisabled();
  await expect(page.getByRole('button', { name: '10:00' })).toBeDisabled();
  await expect(page.getByRole('button', { name: '11:00' })).toBeDisabled();
  await page.getByRole('button', { name: '16:00' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Nome completo').fill('Ana Exemplo');
  await page.getByLabel('E-mail').fill('ana.horario@exemplo.com');
  await page.clock.setFixedTime(new Date(2026, 10, 30, 17, 0));
  await page.getByRole('button', { name: 'Solicitar horário' }).click();

  await expect(page.getByRole('heading', { name: 'Qual o melhor momento?' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('não está mais no futuro');
  await expect(page.getByRole('button', { name: '16:00' })).toBeDisabled();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}'));
  expect(stored.meetings.some((meeting: { email: string }) => meeting.email === 'ana.horario@exemplo.com')).toBe(false);
});

test('routes contract searches to filtered contracts and keeps client search fallback', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('desktop'), 'Global search is desktop-only');
  await seedCommercialData(page);
  await page.goto('/sistemas/agenda-contratos');
  const number = await page.evaluate(() => JSON.parse(localStorage.getItem('vistanology-commercial-v1') ?? '{}').contracts[3].number);
  const search = page.getByLabel('Buscar cliente ou contrato');
  await search.fill(number);
  await search.press('Enter');

  await expect(page).toHaveURL(/\/contratos\?q=VST-\d{4}-004$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Contratos' })).toBeVisible();
  await expect(page.locator('.commercial-contract-card')).toHaveCount(1);
  await expect(page.locator('.commercial-contract-card')).toContainText('Parceria de indicações');

  await page.getByLabel('Buscar contratos').fill('Bruno Martins');
  await page.getByRole('button', { name: 'Aceitos' }).click();
  await expect(page.getByRole('button', { name: 'Aceitos' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/q=Bruno\+Martins/);
  await expect(page).toHaveURL(/status=accepted/);
  await expect(page.locator('.commercial-contract-card')).toHaveCount(1);

  await search.fill('Norte Consultoria');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/clientes$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Clientes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ricardo Alves' })).toBeVisible();
});

test('clears the contract query when restoring the demonstration', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('desktop'), 'Sidebar reset is desktop-only');
  await page.goto('/sistemas/agenda-contratos/contratos?q=Parceria');
  await expect(page.getByLabel('Buscar contratos')).toHaveValue('Parceria');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Restaurar demonstração' }).click();

  await expect(page).toHaveURL(/\/contratos$/);
  await expect(page.getByLabel('Buscar contratos')).toHaveValue('');
  await page.reload();
  await expect(page.getByLabel('Buscar contratos')).toHaveValue('');
});

test('traps mobile menu focus, closes on Escape and returns focus to the trigger', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'Mobile-specific keyboard interaction');
  await page.goto('/sistemas/agenda-contratos');
  const trigger = page.getByRole('button', { name: 'Abrir menu' });
  const sidebar = page.locator('.commercial-sidebar');
  const close = sidebar.getByRole('button', { name: 'Fechar menu' });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toHaveAttribute('aria-controls', 'commercial-mobile-sidebar');
  await expect(sidebar).toBeHidden();
  await page.setViewportSize({ width: 390, height: 473 });

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar).toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('.commercial-frame')).toHaveAttribute('inert', '');
  await expect(close).toBeFocused();
  const firstLink = sidebar.locator('.commercial-sidebar__brand a');
  await page.keyboard.press('Shift+Tab');
  await expect(firstLink).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  const restoreButton = sidebar.getByRole('button', { name: 'Restaurar demonstração' });
  await expect(restoreButton).toBeFocused();
  await expect(restoreButton).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(firstLink).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await expect(sidebar).toBeHidden();
});
