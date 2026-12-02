import type { SiteProject } from '../data/studio';
import { parseProject } from './projectSchema';

export const PROJECTS_STORAGE_KEY = 'vistanology-medical-projects-v1';
export const PROJECT_VERSIONS_STORAGE_KEY = 'vistanology-medical-project-versions-v1';
const MAX_PROJECT_VERSIONS = 12;

export interface ProjectVersion {
  id: string;
  projectId: string;
  label: string;
  createdAt: string;
  project: SiteProject;
}

export type ProjectLibraryResult = {
  projects: SiteProject[];
  error: string;
};

type StoredProjects = {
  projects: SiteProject[];
  invalidRecords: unknown[];
  canSave: boolean;
  error: string;
};

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readStoredProjects(): StoredProjects {
  if (typeof window === 'undefined') return { projects: [], invalidRecords: [], canSave: false, error: '' };
  try {
    const stored = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (stored === null) return { projects: [], invalidRecords: [], canSave: true, error: '' };
    const parsed = JSON.parse(stored) as unknown;
    if (!Array.isArray(parsed)) return { projects: [], invalidRecords: [], canSave: false, error: 'A biblioteca local está em um formato inválido. Exporte um backup antes de substituí-la.' };
    const projects: SiteProject[] = [];
    const invalidRecords: unknown[] = [];
    for (const record of parsed) {
      const project = parseProject(record);
      if (project) projects.push(project);
      else invalidRecords.push(record);
    }
    return {
      projects,
      invalidRecords,
      canSave: true,
      error: invalidRecords.length > 0 ? 'Alguns registros locais inválidos foram preservados e não aparecem na biblioteca.' : '',
    };
  } catch (error) {
    return {
      projects: [],
      invalidRecords: [],
      canSave: false,
      error: error instanceof SyntaxError
        ? 'Não foi possível ler a biblioteca local. O conteúdo existente foi preservado.'
        : 'O armazenamento local não está disponível neste navegador.',
    };
  }
}

function writeProjects(records: unknown[]) {
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(records));
}

export function loadProjects(): ProjectLibraryResult {
  const stored = readStoredProjects();
  return {
    projects: [...stored.projects].sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt)),
    error: stored.error,
  };
}

export function listProjects(): SiteProject[] {
  return loadProjects().projects;
}

export function getProject(id: string): SiteProject | undefined {
  return listProjects().find((project) => project.id === id);
}

export function saveProject(project: SiteProject): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = readStoredProjects();
    if (!stored.canSave) return false;
    const projects = [...stored.projects];
    const nextProject = { ...project, updatedAt: new Date().toISOString() };
    const index = projects.findIndex((item) => item.id === project.id);
    if (index >= 0) projects[index] = nextProject;
    else projects.unshift(nextProject);
    writeProjects([...stored.invalidRecords, ...projects]);
    return true;
  } catch {
    return false;
  }
}

function parseProjectVersion(value: unknown): ProjectVersion | undefined {
  if (!isRecord(value)) return undefined;
  if (typeof value.id !== 'string' || typeof value.projectId !== 'string' || typeof value.label !== 'string') return undefined;
  if (typeof value.createdAt !== 'string' || Number.isNaN(Date.parse(value.createdAt))) return undefined;
  const project = parseProject(value.project);
  if (!project || project.id !== value.projectId) return undefined;
  return { id: value.id, projectId: value.projectId, label: value.label, createdAt: value.createdAt, project };
}

function readProjectVersions(): ProjectVersion[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = JSON.parse(window.localStorage.getItem(PROJECT_VERSIONS_STORAGE_KEY) ?? '[]') as unknown;
    if (!Array.isArray(stored)) return [];
    return stored.map(parseProjectVersion).filter((version): version is ProjectVersion => Boolean(version));
  } catch {
    return [];
  }
}

export function listProjectVersions(projectId: string): ProjectVersion[] {
  return readProjectVersions()
    .filter((version) => version.projectId === projectId)
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
    .slice(0, MAX_PROJECT_VERSIONS);
}

export function saveProjectVersion(project: SiteProject, label = ''): ProjectVersion | undefined {
  if (typeof window === 'undefined') return undefined;
  const snapshot = parseProject(project);
  if (!snapshot) return undefined;
  const versions = listProjectVersions(project.id);
  const nextNumber = versions.reduce((highest, version) => {
    const match = /^Versão (\d+)$/.exec(version.label);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0) + 1;
  const version: ProjectVersion = {
    id: makeId(),
    projectId: project.id,
    label: label.trim() || `Versão ${nextNumber}`,
    createdAt: new Date().toISOString(),
    project: structuredClone(snapshot),
  };
  try {
    const otherVersions = readProjectVersions().filter((item) => item.projectId !== project.id);
    window.localStorage.setItem(PROJECT_VERSIONS_STORAGE_KEY, JSON.stringify([version, ...otherVersions, ...versions].slice(0, MAX_PROJECT_VERSIONS + otherVersions.length)));
    return version;
  } catch {
    return undefined;
  }
}

export function getProjectVersion(versionId: string): ProjectVersion | undefined {
  const version = readProjectVersions().find((item) => item.id === versionId);
  return version ? structuredClone(version) : undefined;
}

export function deleteProjectVersion(versionId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PROJECT_VERSIONS_STORAGE_KEY, JSON.stringify(readProjectVersions().filter((version) => version.id !== versionId)));
    return true;
  } catch {
    return false;
  }
}

export function deleteProject(id: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = readStoredProjects();
    if (!stored.canSave) return false;
    const previousProjects = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    writeProjects([...stored.invalidRecords, ...stored.projects.filter((project) => project.id !== id)]);
    try {
      window.localStorage.setItem(PROJECT_VERSIONS_STORAGE_KEY, JSON.stringify(readProjectVersions().filter((version) => version.projectId !== id)));
    } catch (error) {
      if (previousProjects !== null) window.localStorage.setItem(PROJECTS_STORAGE_KEY, previousProjects);
      throw error;
    }
    return true;
  } catch {
    return false;
  }
}

export function duplicateProject(project: SiteProject): SiteProject {
  const now = new Date().toISOString();
  return {
    ...structuredClone(project),
    id: makeId(),
    name: `${project.name} — cópia`,
    createdAt: now,
    updatedAt: now,
  };
}

export function importProject(text: string): SiteProject {
  const parsed = parseProject(JSON.parse(text) as unknown);
  if (!parsed) throw new Error('Este arquivo não é um projeto válido do Vistanology Studio.');
  const now = new Date().toISOString();
  return {
    ...parsed,
    id: makeId(),
    name: `${parsed.name} (importado)`,
    createdAt: now,
    updatedAt: now,
  };
}
