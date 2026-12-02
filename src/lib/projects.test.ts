import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProject } from '../data/studio';
import { deleteProject, deleteProjectVersion, duplicateProject, getProject, getProjectVersion, importProject, listProjects, listProjectVersions, loadProjects, PROJECTS_STORAGE_KEY, PROJECT_VERSIONS_STORAGE_KEY, saveProject, saveProjectVersion } from './projects';

describe('local projects', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves, retrieves and updates a project locally', () => {
    const project = createProject();
    expect(saveProject(project)).toBe(true);
    expect(getProject(project.id)?.name).toBe(project.name);
    expect(saveProject({ ...project, name: 'Site da Dra. Ana' })).toBe(true);
    expect(listProjects()).toHaveLength(1);
    expect(getProject(project.id)?.name).toBe('Site da Dra. Ana');
  });

  it('lists the most recently updated projects first', () => {
    const first = createProject('editorial', 'cardiologia');
    const second = createProject('clinical', 'dermatologia');
    saveProject(first);
    saveProject(second);
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify([
      { ...first, updatedAt: '2026-01-01T00:00:00.000Z' },
      { ...second, updatedAt: '2026-02-01T00:00:00.000Z' },
    ]));
    expect(listProjects().map((project) => project.id)).toEqual([second.id, first.id]);
  });

  it('duplicates a project without sharing nested references', () => {
    const original = createProject();
    const copy = duplicateProject(original);
    copy.content.services[0].title = 'Serviço alterado';
    expect(copy.id).not.toBe(original.id);
    expect(copy.name).toBe(`${original.name} — cópia`);
    expect(original.content.services[0].title).not.toBe('Serviço alterado');
  });

  it('imports a valid project under a fresh identity', () => {
    const original = createProject('impact', 'psiquiatria');
    const imported = importProject(JSON.stringify(original));
    expect(imported.id).not.toBe(original.id);
    expect(imported.name).toBe(`${original.name} (importado)`);
    expect(imported.templateId).toBe('impact');
    expect(imported.profile.specialty).toBe('Psiquiatria');
  });

  it('migrates version 1 projects without losing existing content', () => {
    const current = createProject();
    const legacy = {
      version: 1,
      id: current.id,
      name: current.name,
      templateId: current.templateId,
      createdAt: current.createdAt,
      updatedAt: current.updatedAt,
      profile: current.profile,
      theme: current.theme,
      content: { tagline: current.content.tagline, heroTitle: current.content.heroTitle, heroDescription: current.content.heroDescription, primaryCta: current.content.primaryCta, aboutTitle: current.content.aboutTitle, aboutText: current.content.aboutText, services: current.content.services, faqs: current.content.faqs },
      contact: { phone: current.contact.phone, whatsapp: current.contact.whatsapp, email: current.contact.email, city: current.contact.city, address: current.contact.address, instagram: current.contact.instagram },
      sections: { services: true, about: true, faq: true, contact: true },
    };
    const migrated = importProject(JSON.stringify(legacy));
    expect(migrated.version).toBe(5);
    expect(migrated.contactMode).toBe('complete');
    expect(migrated.appearance).toEqual(current.appearance);
    expect(migrated.content.highlights).toHaveLength(4);
    expect(migrated.contact.whatsappMessage).toContain('agendar uma conversa');
    expect(migrated.sections.floatingContact).toBe(true);
    expect(migrated.profile.doctorName).toBe(current.profile.doctorName);
  });

  it('migrates version 2 projects to the current contact schema', () => {
    const current = createProject('minimal', 'personal-trainer');
    const legacy = { ...current, version: 2, appearance: undefined, contactMode: 'social' };
    const migrated = importProject(JSON.stringify(legacy));
    expect(migrated.version).toBe(5);
    expect(migrated.contactMode).toBe('complete');
    expect(migrated.appearance).toEqual(current.appearance);
    expect(migrated.profile.doctorName).toBe(current.profile.doctorName);
  });

  it('imports and reloads social projects without exposing legacy contacts', () => {
    const original = createProject('minimal', 'psicologia');
    original.contact = { ...original.contact, phone: '+55 (11) 99999-1234', email: 'contato@exemplo.com', address: 'Rua Exemplo, 10', whatsapp: '(11) 99999-1234', instagram: '@caio.exemplo' };
    const imported = importProject(JSON.stringify(original));
    expect(imported.contactMode).toBe('social');
    expect(saveProject(imported)).toBe(true);
    expect(getProject(imported.id)?.contactMode).toBe('social');
    expect(getProject(imported.id)?.contact.instagram).toBe('@caio.exemplo');
  });

  it('rejects an invalid contact mode in version 3 and version 4 projects', () => {
    expect(() => importProject(JSON.stringify({ ...createProject(), version: 3, contactMode: 'unknown' }))).toThrow(/projeto válido/);
    expect(() => importProject(JSON.stringify({ ...createProject(), contactMode: 'unknown' }))).toThrow(/projeto válido/);
  });

  it('rejects malformed or incomplete project files', () => {
    expect(() => importProject('{')).toThrow();
    expect(() => importProject(JSON.stringify({ version: 1 }))).toThrow(/projeto válido/);
    expect(() => importProject(JSON.stringify({ ...createProject(), profile: { doctorName: 'Dra. Ana' } }))).toThrow(/projeto válido/);
    expect(() => importProject(JSON.stringify({ ...createProject(), theme: { accent: 'red', deep: '#000000', soft: '#ffffff' } }))).toThrow(/projeto válido/);
    expect(() => importProject(JSON.stringify({ ...createProject(), appearance: { ...createProject().appearance, heroLayout: 'unknown' } }))).toThrow(/projeto válido/);
  });

  it('deletes only the selected project', () => {
    const first = createProject();
    const second = createProject();
    saveProject(first);
    saveProject(second);
    expect(deleteProject(first.id)).toBe(true);
    expect(listProjects().map((project) => project.id)).toEqual([second.id]);
  });

  it('creates named project versions and restores an independent snapshot', () => {
    const project = createProject();
    const version = saveProjectVersion(project, 'Antes do redesign')!;
    project.content.heroTitle = 'Título alterado após a versão.';

    expect(version.label).toBe('Antes do redesign');
    expect(listProjectVersions(project.id)).toHaveLength(1);
    const restored = getProjectVersion(version.id)!;
    expect(restored.project.content.heroTitle).not.toBe('Título alterado após a versão.');
    restored.project.content.services[0].title = 'Alteração na cópia';
    expect(getProjectVersion(version.id)!.project.content.services[0].title).not.toBe('Alteração na cópia');
  });

  it('numbers versions automatically and keeps only the twelve newest snapshots', () => {
    const project = createProject();
    const otherProject = createProject('clinical', 'dermatologia');
    for (let index = 0; index < 13; index += 1) saveProjectVersion(project);
    saveProjectVersion(otherProject, 'Versão de outro projeto');
    const versions = listProjectVersions(project.id);

    expect(versions).toHaveLength(12);
    expect(versions[0].label).toBe('Versão 13');
    expect(versions.some((version) => version.label === 'Versão 1')).toBe(false);
    expect(listProjectVersions(otherProject.id)[0].label).toBe('Versão de outro projeto');
  });

  it('deletes one version and removes all versions when the project is deleted', () => {
    const project = createProject();
    const first = saveProjectVersion(project)!;
    const second = saveProjectVersion(project)!;

    expect(deleteProjectVersion(first.id)).toBe(true);
    expect(listProjectVersions(project.id).map((version) => version.id)).toEqual([second.id]);
    saveProject(project);
    expect(deleteProject(project.id)).toBe(true);
    expect(listProjectVersions(project.id)).toEqual([]);
  });

  it('ignores malformed version records and handles version storage failures safely', () => {
    window.localStorage.setItem(PROJECT_VERSIONS_STORAGE_KEY, JSON.stringify([{ id: 'invalida' }]));
    expect(listProjectVersions('qualquer-projeto')).toEqual([]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(saveProjectVersion(createProject())).toBeUndefined();
    expect(deleteProjectVersion('invalida')).toBe(false);
  });

  it('preserves invalid library records when loading and saving valid projects', () => {
    const project = createProject();
    const invalidRecord = { id: 'registro-invalido', version: 4 };
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify([invalidRecord, project]));

    const library = loadProjects();
    expect(library.projects.map((item) => item.id)).toEqual([project.id]);
    expect(library.error).toContain('inválidos foram preservados');
    expect(saveProject({ ...project, name: 'Projeto atualizado' })).toBe(true);

    const records = JSON.parse(window.localStorage.getItem(PROJECTS_STORAGE_KEY)!) as unknown[];
    expect(records[0]).toEqual(invalidRecord);
    expect(records).toHaveLength(2);
  });

  it('restores the project when version cleanup fails during deletion', () => {
    const project = createProject();
    saveProject(project);
    saveProjectVersion(project);
    const originalSetItem = Storage.prototype.setItem;
    let writes = 0;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key: string, value: string) {
      writes += 1;
      if (writes === 2) throw new Error('quota');
      originalSetItem.call(this, key, value);
    });

    expect(deleteProject(project.id)).toBe(false);
    expect(listProjects().map((item) => item.id)).toEqual([project.id]);
    expect(listProjectVersions(project.id)).toHaveLength(1);
  });

  it('handles invalid storage and localStorage failures safely', () => {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, 'invalid-json');
    expect(listProjects()).toEqual([]);
    expect(saveProject(createProject())).toBe(false);
    expect(window.localStorage.getItem(PROJECTS_STORAGE_KEY)).toBe('invalid-json');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(saveProject(createProject())).toBe(false);
  });
});
