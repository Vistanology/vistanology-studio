import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('application routes', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders the studio selection hub with a single main landmark', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /escolha o seu ponto de partida/i }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /entrar no studio/i })).toHaveAttribute('href', '/medical');
    expect(screen.getAllByText('Em preparação', { exact: true })).toHaveLength(2);
  });

  it('redirects legacy demo routes to the template library', async () => {
    window.history.pushState({}, '', '/demos/neurologia');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /seu próximo site de saúde/i }, { timeout: 5000 })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/medical');
  });

  it('creates a local project when opening a new editor', async () => {
    window.history.pushState({}, '', '/editor/novo?template=clinical&especialidade=ginecologia');
    render(<App />);
    expect(await screen.findByLabelText('Nome do projeto')).toHaveValue('Novo site — Ginecologia');
    expect(screen.getByLabelText('Nome do profissional')).toHaveValue('Dra. Lívia Prado');
    expect(window.location.pathname).toMatch(/^\/editor\/[^/]+$/);
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('vistanology-medical-projects-v1') ?? '[]')).toHaveLength(1);
    });
  });

  it('renders an accessible 404 state for unknown routes', async () => {
    window.history.pushState({}, '', '/rota-inexistente');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /este caminho/i })).toBeInTheDocument();
    expect(document.title).toContain('Página não encontrada');
  });

  it('has no automated accessibility violations on the studio hub', async () => {
    const { container } = render(<App />);
    await screen.findByRole('heading', { level: 1, name: /escolha o seu ponto de partida/i }, { timeout: 5000 });
    expect((await axe(container)).violations).toEqual([]);
  });

  it('renders the medical library at its dedicated route', async () => {
    window.history.pushState({}, '', '/medical');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /seu próximo site de saúde/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quatro bases. Infinitas possibilidades.' })).toBeInTheDocument();
  });

  it('links the business studio from the hub and renders it at /business', async () => {
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: /escolha o seu ponto de partida/i }, { timeout: 5000 });
    expect(screen.getByRole('link', { name: /abrir o business studio/i })).toHaveAttribute('href', '/business');
    window.history.pushState({}, '', '/business');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /seu negócio merece um site à altura/i }, { timeout: 5000 })).toBeInTheDocument();
  });
});
