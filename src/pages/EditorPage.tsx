import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, Download, Eye, FileJson, Globe2, History, LayoutTemplate, LoaderCircle, Monitor, Palette, Save, Smartphone, Tablet, X } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Seo } from '../components/Seo';
import { AppearancePanel } from '../components/editor/AppearancePanel';
import { ContentPanel } from '../components/editor/ContentPanel';
import { SectionsPanel } from '../components/editor/SectionsPanel';
import { SeoPanel } from '../components/editor/SeoPanel';
import { VersionHistoryDialog } from '../components/editor/VersionHistoryDialog';
import { useProjectAutosave } from '../hooks/useProjectAutosave';
import { applySpecialtyPreset, createProject, getSpecialtyPreset, templates, type SiteProject, type TemplateId } from '../data/studio';
import { downloadBlob, downloadFile } from '../lib/download';
import { generateSiteDocument, generateStandaloneHtml } from '../lib/exportSite';
import { optimizeImage } from '../lib/image';
import { getProject, saveProject } from '../lib/projects';
import { generateShareCard, shareCardFilename } from '../lib/shareCard';
import { slugify } from '../lib/sitePresentation';

type EditorTab = 'content' | 'appearance' | 'sections' | 'seo';
type Device = 'desktop' | 'tablet' | 'mobile';

const tabs = [
  ['content', 'Conteúdo', Copy],
  ['appearance', 'Aparência', Palette],
  ['sections', 'Seções', LayoutTemplate],
  ['seo', 'SEO', Globe2],
] as const;

export function EditorPage() {
  const { projectId = 'novo' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const photoInput = useRef<HTMLInputElement>(null);
  const previewFrameRef = useRef<HTMLIFrameElement>(null);
  const previewStateRef = useRef({ scrollY: 0, openDetails: [] as string[] });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [project, setProject] = useState<SiteProject | undefined>(() => {
    if (projectId !== 'novo') return getProject(projectId);
    const requestedTemplate = templates.some((template) => template.id === searchParams.get('template')) ? searchParams.get('template') as TemplateId : 'editorial';
    const requestedProfession = searchParams.get('profissao') ?? searchParams.get('especialidade') ?? (searchParams.get('modo') === 'social' ? 'personal-trainer' : 'cardiologia');
    return createProject(requestedTemplate, requestedProfession);
  });
  const { saveState, setSaveState } = useProjectAutosave(project, projectId);
  const requestedTab = searchParams.get('aba');
  const [tab, setTab] = useState<EditorTab>(tabs.some(([id]) => id === requestedTab) ? requestedTab as EditorTab : 'content');
  const [device, setDevice] = useState<Device>('desktop');

  useEffect(() => {
    if (!tabs.some(([id]) => id === requestedTab)) return;
    const nextTab = requestedTab as EditorTab;
    setTab((current) => current === nextTab ? current : nextTab);
  }, [requestedTab]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [imageError, setImageError] = useState('');
  const [processingImage, setProcessingImage] = useState(false);
  const [exportingShareCard, setExportingShareCard] = useState(false);
  const [shareCardError, setShareCardError] = useState('');

  useEffect(() => {
    if (projectId !== 'novo' || !project) return;
    if (!saveProject(project)) {
      setSaveState('error');
      return;
    }
    navigate(`/editor/${project.id}`, { replace: true });
  }, [projectId, navigate]);

  useEffect(() => {
    if (!restoredNotice) return;
    const timeout = window.setTimeout(() => setRestoredNotice(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [restoredNotice]);

  const previewDocument = useMemo(() => project ? generateSiteDocument(project) : '', [project]);
  const business = project?.segment === 'business';

  if (!project) {
    return (
      <div className="editor-not-found">
        <Logo />
        <h1>Projeto não encontrado.</h1>
        <p>Ele pode ter sido excluído ou pertence a outro navegador.</p>
        <Link className="button button--primary" to="/">Voltar aos Studios</Link>
      </div>
    );
  }

  const update = (patch: Partial<SiteProject>) => setProject((current) => current ? { ...current, ...patch } : current);

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setImageError('');
    setProcessingImage(true);
    try {
      const photo = await optimizeImage(file);
      setProject((current) => current ? {
        ...current,
        profile: { ...current.profile, photo, photoAlt: current.profile.photoAlt || `Retrato de ${current.profile.doctorName}` },
      } : current);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Não foi possível processar a imagem.');
    } finally {
      setProcessingImage(false);
      if (photoInput.current) photoInput.current.value = '';
    }
  };

  const exportHtml = async () => {
    setExporting(true);
    setExportError('');
    try {
      const html = await generateStandaloneHtml(project);
      downloadFile(html, `${slugify(project.profile.clinicName || project.profile.doctorName)}.html`, 'text/html;charset=utf-8');
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Não foi possível exportar o site.');
    } finally {
      setExporting(false);
    }
  };

  const exportJson = () => {
    downloadFile(JSON.stringify(project, null, 2), `${slugify(project.name)}.json`, 'application/json');
  };

  const exportShareCard = async () => {
    setExportingShareCard(true);
    setShareCardError('');
    try {
      const blob = await generateShareCard(project);
      downloadBlob(blob, shareCardFilename(project));
    } catch (error) {
      setShareCardError(error instanceof Error ? error.message : 'Não foi possível gerar o cartão social.');
    } finally {
      setExportingShareCard(false);
    }
  };

  const applyPreset = () => {
    const preset = getSpecialtyPreset(project.profile.specialty, project.contactMode);
    if (preset) setProject((current) => current ? applySpecialtyPreset(current, preset.id) : current);
  };

  const restoreVersion = (restored: SiteProject) => {
    setSaveState('saving');
    setRestoredNotice('Versão restaurada e enviada para o salvamento automático.');
    setProject({ ...restored, updatedAt: new Date().toISOString() });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const previousKeys = ['ArrowLeft', 'ArrowUp'];
    const nextKeys = ['ArrowRight', 'ArrowDown'];
    let nextIndex = index;
    if (previousKeys.includes(event.key)) nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (nextKeys.includes(event.key)) nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    setTab(tabs[nextIndex][0]);
    tabRefs.current[nextIndex]?.focus();
  };

  const handlePreviewLoad = () => {
    const frame = previewFrameRef.current;
    const doc = frame?.contentDocument;
    const view = doc?.defaultView;
    if (!frame || !doc || !view) return;

    const state = previewStateRef.current;
    const restore = () => {
      const currentDoc = frame.contentDocument;
      const currentView = currentDoc?.defaultView;
      if (!currentDoc || !currentView) return;
      const previousScrollBehavior = currentDoc.documentElement.style.scrollBehavior;
      currentDoc.documentElement.style.scrollBehavior = 'auto';
      currentView.scrollTo(0, state.scrollY);
      const openDetails = new Set(state.openDetails);
      currentDoc.querySelectorAll<HTMLDetailsElement>('details[data-faq-id]').forEach((detail) => {
        if (openDetails.has(detail.dataset.faqId ?? '')) detail.setAttribute('open', '');
      });
      currentView.requestAnimationFrame(() => {
        currentDoc.documentElement.style.scrollBehavior = previousScrollBehavior;
      });
    };

    if (doc.readyState === 'complete') restore();
    else doc.addEventListener('DOMContentLoaded', restore, { once: true });

    const capture = () => {
      previewStateRef.current = {
        scrollY: view.scrollY,
        openDetails: Array.from(doc.querySelectorAll<HTMLDetailsElement>('details[data-faq-id]')).flatMap((detail) => detail.open ? [detail.dataset.faqId ?? ''] : []),
      };
    };
    doc.addEventListener('scroll', capture, { passive: true });
    doc.addEventListener('toggle', capture, true);
    capture();
  };

  return (
    <>
      <Seo title={business ? 'Editor de site para negócios' : 'Editor de site médico'} description={business ? 'Edite conteúdo, identidade, SEO e contatos do seu site profissional.' : 'Edite conteúdo, identidade, SEO e contatos do seu site médico.'} path={`/editor/${project.id}`} noIndex />
      <div className="medical-editor">
        <header className="editor-topbar">
          <div className="editor-topbar__brand"><Logo compact /><span className="editor-topbar__divider" /><input aria-label="Nome do projeto" value={project.name} onChange={(event) => update({ name: event.target.value })} /></div>
          <div className="editor-topbar__status" aria-live="polite">
            {saveState === 'saving' ? <><LoaderCircle className="spin" size={15} aria-hidden="true" /> Salvando…</> : saveState === 'error' ? <><X size={15} aria-hidden="true" /> Falha ao salvar</> : <><Check size={15} aria-hidden="true" /> Salvo no navegador</>}
          </div>
          <div className="editor-topbar__actions">
            <Link className="button button--secondary button--small" to={`/preview/${project.id}`} target="_blank" aria-label="Ver site"><Eye size={16} aria-hidden="true" /> <span className="editor-topbar__action-label">Ver site</span></Link>
            <button type="button" className="button button--secondary button--small" aria-label="Histórico de versões" onClick={() => setHistoryOpen(true)}><History size={16} aria-hidden="true" /> <span className="editor-topbar__action-label">Versões</span></button>
            <details className="export-menu">
              <summary className="button button--primary button--small" aria-label="Exportar projeto"><Download size={16} aria-hidden="true" /> <span className="editor-topbar__action-label">Exportar</span> <ChevronDown size={14} aria-hidden="true" /></summary>
              <div className="export-menu__panel">
                <button type="button" onClick={exportHtml} disabled={exporting}>{exporting ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}<span><strong>Site em HTML</strong><small>Arquivo autônomo para publicar</small></span></button>
                <button type="button" onClick={exportJson}><FileJson size={18} aria-hidden="true" /><span><strong>Projeto editável</strong><small>JSON para importar depois</small></span></button>
              </div>
            </details>
          </div>
        </header>

        <div className="editor-workspace">
          <aside className="editor-sidebar" aria-label="Ferramentas de edição">
            <div className="editor-tabs" role="tablist" aria-label="Categorias do editor">
              {tabs.map(([id, label, Icon], index) => (
                <button
                  key={id}
                  ref={(element) => { tabRefs.current[index] = element; }}
                  id={`editor-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-controls={`editor-panel-${id}`}
                  aria-selected={tab === id}
                  tabIndex={tab === id ? 0 : -1}
                  onClick={() => setTab(id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <Icon size={16} aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
            <div className="editor-sidebar__scroll">
              <div id="editor-panel-content" role="tabpanel" aria-labelledby="editor-tab-content" hidden={tab !== 'content'} tabIndex={tab === 'content' ? 0 : -1}>
                {tab === 'content' && <ContentPanel project={project} onChange={setProject} onApplyPreset={applyPreset} onChoosePhoto={() => photoInput.current?.click()} processingImage={processingImage} imageError={imageError} />}
              </div>
              <div id="editor-panel-appearance" role="tabpanel" aria-labelledby="editor-tab-appearance" hidden={tab !== 'appearance'} tabIndex={tab === 'appearance' ? 0 : -1}>
                {tab === 'appearance' && <AppearancePanel project={project} onChange={setProject} />}
              </div>
              <div id="editor-panel-sections" role="tabpanel" aria-labelledby="editor-tab-sections" hidden={tab !== 'sections'} tabIndex={tab === 'sections' ? 0 : -1}>
                {tab === 'sections' && <SectionsPanel project={project} onChange={setProject} />}
              </div>
              <div id="editor-panel-seo" role="tabpanel" aria-labelledby="editor-tab-seo" hidden={tab !== 'seo'} tabIndex={tab === 'seo' ? 0 : -1}>
                {tab === 'seo' && <SeoPanel project={project} onChange={setProject} onExportShareCard={exportShareCard} exportingShareCard={exportingShareCard} shareCardError={shareCardError} />}
              </div>
            </div>
            <div className="editor-sidebar__footer"><Save size={15} aria-hidden="true" /><span>Salvamento automático local</span></div>
          </aside>

          <section className="editor-preview" aria-label="Prévia do site">
            <div className="editor-preview__toolbar">
              <div className="editor-devices" role="group" aria-label="Tamanho da prévia">
                <button type="button" aria-label="Prévia desktop" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Monitor size={17} aria-hidden="true" /></button>
                <button type="button" aria-label="Prévia tablet" aria-pressed={device === 'tablet'} onClick={() => setDevice('tablet')}><Tablet size={17} aria-hidden="true" /></button>
                <button type="button" aria-label="Prévia mobile" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Smartphone size={17} aria-hidden="true" /></button>
              </div>
              <span>{device === 'desktop' ? 'Desktop · 100%' : device === 'tablet' ? 'Tablet · 768 px' : 'Mobile · 390 px'}</span>
              <Link to={`/preview/${project.id}`} target="_blank">Abrir em nova aba <ArrowUpRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="editor-preview__stage">
              <div className={`editor-preview__frame editor-preview__frame--${device}`}>
                <iframe ref={previewFrameRef} title={business ? 'Prévia ao vivo do site' : 'Prévia ao vivo do site médico'} srcDoc={previewDocument} onLoad={handlePreviewLoad} />
              </div>
            </div>
          </section>
        </div>
        <input ref={photoInput} className="sr-only" type="file" accept="image/*" aria-label="Selecionar foto do profissional" onChange={(event) => handlePhoto(event.target.files?.[0])} />
        {historyOpen && <VersionHistoryDialog project={project} onClose={() => setHistoryOpen(false)} onRestore={restoreVersion} />}
        {restoredNotice && <p className="editor-toast" role="status">{restoredNotice}</p>}
        {(exportError || shareCardError) && <p className="editor-toast editor-toast--error" role="alert">{exportError || shareCardError}</p>}
      </div>
    </>
  );
}
