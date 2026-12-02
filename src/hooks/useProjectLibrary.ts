import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SiteProject } from '../data/studio';
import { deleteProject, duplicateProject as createProjectCopy, importProject, loadProjects, saveProject } from '../lib/projects';

export function useProjectLibrary() {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [initialLibrary] = useState(loadProjects);
  const [projects, setProjects] = useState(initialLibrary.projects);
  const [error, setError] = useState(initialLibrary.error);

  const refresh = () => {
    const library = loadProjects();
    setProjects(library.projects);
    setError(library.error);
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      const project = importProject(await file.text());
      if (!saveProject(project)) throw new Error('Não foi possível salvar o projeto importado.');
      refresh();
      navigate(`/editor/${project.id}`);
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Não foi possível importar este arquivo.');
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const remove = (project: SiteProject) => {
    if (!window.confirm(`Excluir "${project.name}" e todas as suas versões? Esta ação não pode ser desfeita.`)) return;
    if (!deleteProject(project.id)) {
      setError('Não foi possível excluir o projeto neste navegador.');
      return;
    }
    refresh();
  };

  const duplicate = (project: SiteProject) => {
    if (!saveProject(createProjectCopy(project))) {
      setError('Não foi possível duplicar o projeto neste navegador.');
      return;
    }
    refresh();
  };

  return { projects, fileInput, error, importFile, remove, duplicate };
}
