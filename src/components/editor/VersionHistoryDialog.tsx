import { useEffect, useRef, useState, type FormEvent } from 'react';
import { History, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { templates, type SiteProject } from '../../data/studio';
import { deleteProjectVersion, listProjectVersions, saveProjectVersion, type ProjectVersion } from '../../lib/projects';

interface VersionHistoryDialogProps {
  project: SiteProject;
  onClose: () => void;
  onRestore: (project: SiteProject) => void;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function contentKey(project: SiteProject) {
  return JSON.stringify({ ...project, updatedAt: '' });
}

export function VersionHistoryDialog({ project, onClose, onRestore }: VersionHistoryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const actionRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocusRef = useRef('');
  const [versions, setVersions] = useState<ProjectVersion[]>(() => listProjectVersions(project.id));
  const [label, setLabel] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [confirmRestoreId, setConfirmRestoreId] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    return () => {
      dialog.close();
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmRestoreId || confirmDeleteId) {
      dialog.querySelector<HTMLButtonElement>('.version-history__confirm button')?.focus();
      return;
    }
    const key = pendingFocusRef.current;
    if (!key) return;
    const target = actionRefs.current.get(key)
      ?? dialog.querySelector<HTMLButtonElement>('.version-history__item-actions button')
      ?? dialog.querySelector<HTMLElement>('#version-label');
    target?.focus();
    pendingFocusRef.current = '';
  }, [confirmRestoreId, confirmDeleteId, versions]);

  const refresh = () => setVersions(listProjectVersions(project.id));

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const version = saveProjectVersion(project, label);
    if (!version) {
      setError('Não foi possível salvar a versão. O armazenamento do navegador pode estar cheio.');
      return;
    }
    setLabel('');
    setConfirmDeleteId('');
    setConfirmRestoreId('');
    setNotice(`${version.label} salva neste navegador.`);
    refresh();
  };

  const handleDelete = (version: ProjectVersion) => {
    setError('');
    setNotice('');
    if (!deleteProjectVersion(version.id)) {
      setError('Não foi possível excluir a versão.');
      return;
    }
    setConfirmDeleteId('');
    setNotice(`${version.label} excluída.`);
    refresh();
  };

  const handleRestore = (version: ProjectVersion) => {
    setError('');
    setNotice('');
    if (contentKey(project) !== contentKey(version.project)) {
      const safetyVersion = saveProjectVersion(project, 'Antes de restaurar');
      if (!safetyVersion) {
        setError('Não foi possível proteger o estado atual. Libere espaço no navegador antes de restaurar.');
        return;
      }
    }
    onRestore(version.project);
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="version-history" aria-labelledby="version-history-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="version-history__header">
        <div>
          <span className="version-history__eyebrow"><History size={14} aria-hidden="true" /> Histórico local</span>
          <h2 id="version-history-title">Versões do projeto</h2>
          <p>Salve pontos de restauração antes de mudanças maiores.</p>
        </div>
        <button type="button" className="version-history__close" aria-label="Fechar histórico de versões" onClick={onClose}><X size={18} aria-hidden="true" /></button>
      </div>

      <form className="version-history__form" onSubmit={handleSave}>
        <label htmlFor="version-label">Nome da versão <span>opcional</span></label>
        <div>
          <input id="version-label" value={label} maxLength={60} onChange={(event) => setLabel(event.target.value)} placeholder="Ex.: Antes de mudar o visual" />
          <button type="submit" className="button button--primary button--small"><Save size={15} aria-hidden="true" /> Salvar versão</button>
        </div>
      </form>

      {error && <p className="version-history__message version-history__message--error" role="alert">{error}</p>}
      {notice && <p className="version-history__message" role="status">{notice}</p>}

      <div className="version-history__list-wrap">
        {versions.length === 0 ? (
          <div className="version-history__empty">
            <History size={24} aria-hidden="true" />
            <strong>Nenhuma versão salva ainda.</strong>
            <p>Crie a primeira para poder voltar a este estado depois.</p>
          </div>
        ) : (
          <ul className="version-history__list">
            {versions.map((version) => {
              const template = templates.find((item) => item.id === version.project.templateId);
              return (
                <li key={version.id} className="version-history__item">
                  <div className="version-history__item-copy">
                    <strong>{version.label}</strong>
                    <span>{dateFormatter.format(new Date(version.createdAt))}</span>
                    <small>{version.project.profile.doctorName} · {template?.name ?? version.project.templateId}</small>
                  </div>
                  {confirmRestoreId === version.id ? (
                    <div className="version-history__confirm" role="group" aria-label={`Confirmar restauração de ${version.label}`}>
                      <span>O estado atual será salvo antes.</span>
                      <button type="button" className="button button--primary button--small" onClick={() => handleRestore(version)}>Confirmar restauração</button>
                      <button type="button" className="button button--secondary button--small" onClick={() => setConfirmRestoreId('')}>Cancelar</button>
                    </div>
                  ) : confirmDeleteId === version.id ? (
                    <div className="version-history__confirm" role="group" aria-label={`Confirmar exclusão de ${version.label}`}>
                      <span>Esta ação não pode ser desfeita.</span>
                      <button type="button" className="button button--danger button--small" onClick={() => handleDelete(version)}>Confirmar exclusão</button>
                      <button type="button" className="button button--secondary button--small" onClick={() => setConfirmDeleteId('')}>Cancelar</button>
                    </div>
                  ) : (
                    <div className="version-history__item-actions">
                      <button ref={(element) => {
                        const key = `restore:${version.id}`;
                        if (element) actionRefs.current.set(key, element);
                        else actionRefs.current.delete(key);
                      }} type="button" aria-label={`Restaurar ${version.label}`} onClick={() => { pendingFocusRef.current = `restore:${version.id}`; setConfirmDeleteId(''); setConfirmRestoreId(version.id); }}><RotateCcw size={15} aria-hidden="true" /> Restaurar</button>
                      <button ref={(element) => {
                        const key = `delete:${version.id}`;
                        if (element) actionRefs.current.set(key, element);
                        else actionRefs.current.delete(key);
                      }} type="button" aria-label={`Excluir ${version.label}`} onClick={() => { pendingFocusRef.current = `delete:${version.id}`; setConfirmRestoreId(''); setConfirmDeleteId(version.id); }}><Trash2 size={15} aria-hidden="true" /> Excluir</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="version-history__note">Até 12 versões por projeto, somente neste navegador. A mais antiga é substituída ao salvar uma nova. Exporte o JSON para manter uma cópia externa.</p>
    </dialog>
  );
}
