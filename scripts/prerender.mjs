import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { publicRoutes } from '../src/lib/publicRoutes.ts';
import { createNotFoundRecoveryScript, normalizeBasePath } from '../src/lib/routeRecovery.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const origin = 'http://127.0.0.1:4174';
const basePath = normalizeBasePath(process.env.VITE_BASE_PATH || '/');
const basePrefix = basePath === '/' ? '' : basePath.slice(0, -1);
const routes = publicRoutes;

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort', '--base', basePath],
  { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
);

let browser;

try {
  await new Promise((resolveReady, reject) => {
    const timeout = setTimeout(() => reject(new Error('O servidor de pré-renderização não iniciou em 30 segundos.')), 30_000);
    let output = '';

    const inspectOutput = (chunk) => {
      output += chunk.toString();
      if (output.includes('Local') && output.includes('4174')) {
        clearTimeout(timeout);
        resolveReady();
      }
    };

    server.stdout.on('data', inspectOutput);
    server.stderr.on('data', inspectOutput);
    server.once('error', reject);
    server.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`O servidor de pré-renderização encerrou com código ${code}.`));
    });
  });

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const runtimeErrors = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });

  for (const route of [...routes, '/rota-inexistente']) {
    const response = await page.goto(`${origin}${basePrefix}${route}`, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`Falha ao carregar ${route}: HTTP ${response?.status()}.`);
    await page.locator('main h1').first().waitFor();
    await page.evaluate(() => document.fonts.ready);

    const pageHtml = (await page.content()).replaceAll(`${origin}/`, '/');
    let html = `<!DOCTYPE html>\n${pageHtml}`;
    if (route === '/rota-inexistente') {
      if (!html.includes('</body>')) throw new Error('A página 404 não contém um fechamento de body.');
      html = html.replace('</body>', `${createNotFoundRecoveryScript(basePath)}\n</body>`);
    }

    const outputPath = route === '/'
      ? resolve(dist, 'index.html')
      : route === '/rota-inexistente'
        ? resolve(dist, '404.html')
        : resolve(dist, route.slice(1), 'index.html');
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, 'utf8');
    console.log(`Pré-renderizado: ${route}`);
  }

  if (runtimeErrors.length > 0) {
    throw new Error(`Erros de runtime durante a pré-renderização:\n${runtimeErrors.join('\n')}`);
  }

  const customDomain = process.env.CUSTOM_DOMAIN;
  if (customDomain) {
    const label = '[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?';
    const hostnamePattern = new RegExp(`^(?=.{1,253}$)(?:${label}\\.)+${label}$`);
    if (!hostnamePattern.test(customDomain)) {
      throw new Error('CUSTOM_DOMAIN deve ser um hostname simples, sem protocolo, barra ou espaços.');
    }

    await writeFile(resolve(dist, 'CNAME'), `${customDomain}\n`, 'utf8');
    console.log(`CNAME gerado em dist/CNAME para ${customDomain}.`);
  }

  console.log(`${routes.length} páginas públicas e a página 404 foram geradas em dist/.`);
} finally {
  await browser?.close();
  server.kill();
}
