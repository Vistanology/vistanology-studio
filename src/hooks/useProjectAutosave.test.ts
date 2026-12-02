import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProject } from '../data/studio';
import { getProject, saveProject } from '../lib/projects';
import { useProjectAutosave } from './useProjectAutosave';

describe('project autosave', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('debounces project changes before saving', () => {
    const project = createProject();
    const { result } = renderHook(() => useProjectAutosave(project, project.id));

    expect(result.current.saveState).toBe('saving');
    act(() => vi.advanceTimersByTime(449));
    expect(result.current.saveState).toBe('saving');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.saveState).toBe('saved');
    expect(getProject(project.id)?.name).toBe(project.name);
  });

  it('saves the latest project when the page is hidden', () => {
    const project = createProject();
    saveProject(project);
    const updated = { ...project, name: 'Projeto atualizado' };
    const { rerender } = renderHook(({ current }) => useProjectAutosave(current, current.id), { initialProps: { current: project } });

    rerender({ current: updated });
    act(() => window.dispatchEvent(new Event('pagehide')));
    expect(getProject(project.id)?.name).toBe('Projeto atualizado');
  });

  it('reports storage failures without throwing', () => {
    const project = createProject();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const { result, unmount } = renderHook(() => useProjectAutosave(project, project.id));

    act(() => vi.advanceTimersByTime(450));
    expect(result.current.saveState).toBe('error');
    unmount();
  });
});
