import { useEffect, useRef, useState } from 'react';
import type { SiteProject } from '../data/studio';
import { saveProject } from '../lib/projects';

export type ProjectSaveState = 'saved' | 'saving' | 'error';

export function useProjectAutosave(project: SiteProject | undefined, projectId: string) {
  const [saveState, setSaveState] = useState<ProjectSaveState>('saved');
  const projectRef = useRef(project);
  projectRef.current = project;

  useEffect(() => {
    if (!project || projectId === 'novo') return;
    setSaveState('saving');
    const timeout = window.setTimeout(() => {
      setSaveState(saveProject(project) ? 'saved' : 'error');
    }, 450);
    return () => window.clearTimeout(timeout);
  }, [project, projectId]);

  useEffect(() => {
    const saveLatest = () => {
      if (projectRef.current) saveProject(projectRef.current);
    };
    window.addEventListener('pagehide', saveLatest);
    window.addEventListener('beforeunload', saveLatest);
    return () => {
      saveLatest();
      window.removeEventListener('pagehide', saveLatest);
      window.removeEventListener('beforeunload', saveLatest);
    };
  }, []);

  return { saveState, setSaveState };
}
