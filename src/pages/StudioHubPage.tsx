import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight, ArrowUpRight, Briefcase, CalendarDays, Check, CheckCircle2, CircleAlert,
  ClipboardCheck, FileUp, Monitor, ShieldCheck, Smile, Sparkles, Stethoscope,
  UserRound, X, type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { Seo } from '../components/Seo';
import { StudioAreaExplorer } from '../components/StudioAreaExplorer';
import { businessSocialPresets, businessSpecialtyPresets, specialtyPresets, templates, type SiteProject } from '../data/studio';
import { useProjectLibrary } from '../hooks/useProjectLibrary';
import { publicAsset } from '../lib/assets';
import { reviewProject, type ProjectReview } from '../lib/projectReview';
import { formatProjectDate } from '../lib/sitePresentation';
import '../studio-hub.css';

type StudioChoice = {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  meta: string;
  available: boolean;
  to?: string;
  ctaLabel: string;
  icon: LucideIcon;
};

const studioChoices: StudioChoice[] = [
  {
    id: 'medical',
    name: 'Medical Studio',
    eyebrow: 'Saúde, ciência e cuidado',
    description: 'Sites autorais para médicos, clínicas e profissionais de saúde, com bases editáveis e contato rápido.',
    meta: `${templates.length} modelos · ${specialtyPresets.length} especialidades · modo social`,
    available: true,
    to: '/medical',
    ctaLabel: 'Entrar no Studio',
    icon: Stethoscope,
  },
  {
    id: 'business',
    name: 'Business Studio',
    eyebrow: 'Negócios, serviços e presença',
    description: 'Sites profissionais para restaurantes, estúdios, escritórios, lojas e autônomos de todos os setores.',
    meta: `${templates.length} modelos · ${businessSpecialtyPresets.length + businessSocialPresets.length} setores · modo social`,
    available: true,
    to: '/business',
    ctaLabel: 'Abrir o Business Studio',
    icon: Briefcase,
  },
  {
    id: 'dental',
    name: 'Dental Studio',
    eyebrow: 'Sorriso, confiança e precisão',
    description: 'Uma linha dedicada a dentistas e clínicas odontológicas, com uma identidade visual própria.',
    meta: 'Identidade editorial · foco em tratamentos',
    available: false,
    ctaLabel: 'Entrar no Studio',
    icon: Smile,
  },
  {
    id: 'personal',
    name: 'Personal Studio',
    eyebrow: 'Movimento, método e presença',
    description: 'Bases para personal trainers e profissionais de bem-estar que querem uma presença digital marcante.',
    meta: 'Presença pessoal · WhatsApp e Instagram',
    available: false,
    ctaLabel: 'Entrar no Studio',
    icon: UserRound,
  },
];

const featuredStudios = new Set(['medical', 'business']);

const reviewStatusLabels: Record<ProjectReview['status'], string> = {
  ready: 'Pronto para publicar',
  attention: 'Quase pronto',
  incomplete: 'Precisa de atenção',
};

function StudioMark() {
  return (
    <div className="studio-hub-orbit" aria-hidden="true">
      <div className="studio-hub-orbit__glow" />
      <div className="studio-hub-orbit__ring studio-hub-orbit__ring--outer" />
      <div className="studio-hub-orbit__ring studio-hub-orbit__ring--inner" />
      <div className="studio-hub-orbit__path">
        <span className="studio-hub-orbit__dot studio-hub-orbit__dot--one" />
        <span className="studio-hub-orbit__dot studio-hub-orbit__dot--two" />
        <span className="studio-hub-orbit__dot studio-hub-orbit__dot--three" />
      </div>
      <div className="studio-hub-orbit__center">
        <svg viewBox="0 0 44 44"><path d="M7 9h7l8 20 8-20h7L25 38h-6L7 9Z" fill="currentColor" /><path d="M22 21v12M16 27h12" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" /></svg>
      </div>
      <span className="studio-hub-orbit__label studio-hub-orbit__label--medical"><Stethoscope size={14} /> Medical</span>
      <span className="studio-hub-orbit__label studio-hub-orbit__label--business"><Briefcase size={14} /> Business</span>
      <span className="studio-hub-orbit__label studio-hub-orbit__label--dental"><Smile size={14} /> Dental</span>
      <span className="studio-hub-orbit__label studio-hub-orbit__label--personal"><UserRound size={14} /> Personal</span>
      <span className="studio-hub-orbit__label studio-hub-orbit__label--systems"><CalendarDays size={14} /> Sistemas</span>
    </div>
  );
}

function SystemPreview() {
  return (
    <div className="studio-system-preview" aria-hidden="true">
      <div className="studio-system-preview__top"><span /><span /><span /><small>agenda & contratos</small></div>
      <div className="studio-system-preview__body">
        <div className="studio-system-preview__sidebar"><b>V</b><i /><i /><i /><i /></div>
        <div className="studio-system-preview__content">
          <div className="studio-system-preview__heading"><span><small>VISÃO GERAL</small><strong>Boa tarde.</strong></span><i>+ Nova reunião</i></div>
          <div className="studio-system-preview__metrics"><span><small>Reuniões</small><strong>04</strong></span><span><small>Pipeline</small><strong>R$ 12,6k</strong></span><span><small>Aceitos</small><strong>R$ 5,7k</strong></span></div>
          <div className="studio-system-preview__panels">
            <div><small>PRÓXIMOS ENCONTROS</small><span><i>29</i><b>Apresentação de proposta<em>Marina Costa · 14:00</em></b><strong>Confirmada</strong></span><span><i>30</i><b>Diagnóstico inicial<em>Ricardo Alves · 10:00</em></b><strong>Agendada</strong></span></div>
            <div><small>CONTRATOS</small><span><i /><b>Desenvolvimento digital<em>VST-2026-001</em></b><strong>R$ 4,8k</strong></span><span><i /><b>Consultoria estratégica<em>VST-2026-002</em></b><strong>R$ 3,2k</strong></span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudioHubPage() {
  const reviewDialog = useRef<HTMLDialogElement>(null);
  const [reviewingProject, setReviewingProject] = useState<SiteProject | null>(null);
  const { projects, fileInput, error: importError, importFile } = useProjectLibrary();

  useEffect(() => {
    const dialog = reviewDialog.current;
    if (!dialog) return;
    if (reviewingProject && !dialog.open) dialog.showModal();
    if (!reviewingProject && dialog.open) dialog.close();
  }, [reviewingProject]);

  const recentProjects = projects.slice(0, 3);
  const averageScore = projects.length
    ? Math.round(projects.reduce((total, project) => total + reviewProject(project).score, 0) / projects.length)
    : 0;
  const activeReview = reviewingProject ? reviewProject(reviewingProject) : null;

  return (
    <>
      <Seo
        title="Central de Studios para saúde, negócios e bem-estar"
        description="Escolha o Studio Vistanology ideal para o seu trabalho. Medical e Business Studios disponíveis, explorador por área com centenas de bases editáveis, Dental e Personal em preparação e Agenda & Contratos para organizar a operação."
        path="/"
        brand="Vistanology Studios"
        schema={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Vistanology Studios', applicationCategory: 'DesignApplication', inLanguage: 'pt-BR' }}
      />

      <section className="studio-hub-hero">
        <div className="container studio-hub-hero__grid">
          <div className="studio-hub-hero__copy">
            <p className="eyebrow"><span className="status-dot" /> VISTANOLOGY STUDIOS</p>
            <h1>Escolha o seu <br /><em>ponto de partida.</em></h1>
            <p>Um ecossistema de produtos digitais para profissionais que querem presença, clareza e uma operação organizada.</p>
            <div className="hero-actions">
              <ButtonLink to="#studios">Escolher um Studio <ArrowRight size={16} aria-hidden="true" /></ButtonLink>
              <ButtonLink to="#areas" variant="secondary">Explorar por área</ButtonLink>
            </div>
            <div className="studio-hub-hero__benefits">
              <span><ShieldCheck size={15} aria-hidden="true" /> Dados no navegador</span>
              <span><Check size={15} aria-hidden="true" /> Sem programação</span>
              <span><Check size={15} aria-hidden="true" /> Exportação própria</span>
            </div>
          </div>
          <StudioMark />
        </div>
        <div className="container studio-hub-proof">
          <span><small>01</small> Medical disponível</span>
          <span><small>02</small> Business disponível</span>
          <span><small>03</small> Dental em preparação</span>
          <span><small>04</small> Personal em preparação</span>
          <span><small>05</small> Agenda & Contratos disponível</span>
        </div>
      </section>

      <section className="section studio-hub-studios" id="studios">
        <div className="container">
          <div className="section-topline">
            <div><p className="eyebrow">Escolha seu universo</p><h2>Um Studio para cada<br />forma de trabalhar.</h2><p>Cada linha tem direção de arte, conteúdo e recursos próprios. Entre pelo caminho que combina com o seu trabalho.</p></div>
            <span className="studio-library__hint"><Sparkles size={17} aria-hidden="true" /> Qualidade Vistanology em cada base</span>
          </div>
          <div className="studio-choice-grid">
            {studioChoices.map((studio, index) => {
              const Icon = studio.icon;
              return (
                <article className={`studio-choice-card studio-choice-card--${studio.id}${featuredStudios.has(studio.id) ? ' is-feature' : ''}${studio.available ? '' : ' is-upcoming'}`} key={studio.id}>
                  <div className="studio-choice-card__visual">
                    {studio.id === 'medical' && <img src={publicAsset('/images/photos/cardiologist.jpg')} alt="" />}
                    {studio.id === 'business' && <img src={publicAsset('/images/business/business-arquitetura-01.jpg')} alt="" />}
                    <div className="studio-choice-card__visual-grid" />
                    <span className="studio-choice-card__number">0{index + 1}</span>
                    <span className={`studio-choice-card__status${studio.available ? ' is-available' : ''}`}>{studio.available ? 'Disponível' : 'Em preparação'}</span>
                    <div className="studio-choice-card__icon"><Icon size={30} strokeWidth={1.4} aria-hidden="true" /></div>
                    {studio.available && <div className="studio-choice-card__seal"><Check size={14} aria-hidden="true" /> Pronto para criar</div>}
                  </div>
                  <div className="studio-choice-card__body">
                    <p className="eyebrow">{studio.eyebrow}</p>
                    <h3>{studio.name}</h3>
                    <p>{studio.description}</p>
                    <small>{studio.meta}</small>
                    {studio.available ? (
                      <Link className="button button--light button--full" to={studio.to!}>{studio.ctaLabel} <ArrowUpRight size={16} aria-hidden="true" /></Link>
                    ) : (
                      <span className="studio-choice-card__soon">Em breve <ArrowRight size={16} aria-hidden="true" /></span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <StudioAreaExplorer />

      <section className="studio-hub-systems">
        <div className="container">
          <div className="studio-system-card">
            <div className="studio-system-card__copy">
              <p className="eyebrow"><span className="status-dot" /> SISTEMA DISPONÍVEL</p>
              <h2>Agenda &amp;<br /><em>Contratos.</em></h2>
              <p>Organize clientes, reuniões, propostas e aceites em um workspace comercial simples, bonito e local.</p>
              <ul>
                <li><Check size={15} aria-hidden="true" /> Agenda semanal e agendamento público</li>
                <li><Check size={15} aria-hidden="true" /> Clientes, pipeline e modelos de contrato</li>
                <li><Check size={15} aria-hidden="true" /> Dados demonstrativos salvos no navegador</li>
              </ul>
              <Link className="button button--light" to="/sistemas/agenda-contratos">Abrir o sistema <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <SystemPreview />
          </div>
        </div>
      </section>

      <section className="section studio-hub-projects" id="projetos">
        <div className="container">
          <div className="section-topline">
            <div><p className="eyebrow">Retome de onde parou</p><h2>Seus projetos,<br />com clareza.</h2><p>Veja o que está pronto, o que falta e continue editando sem perder o contexto.</p></div>
            <div className="studio-projects__actions">
              <input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" aria-label="Selecionar projeto JSON" onChange={(event) => importFile(event.target.files?.[0])} />
              <button className="button button--secondary" type="button" onClick={() => fileInput.current?.click()}><FileUp size={16} aria-hidden="true" /> Importar projeto</button>
              <ButtonLink to="/editor/novo">Novo projeto</ButtonLink>
            </div>
          </div>
          {importError && <p className="form-note form-note--error" role="alert">{importError}</p>}
          {recentProjects.length > 0 ? (
            <>
              <div className="studio-hub-projects__summary">
                <span><ClipboardCheck size={18} aria-hidden="true" /><strong>{projects.length}</strong> {projects.length === 1 ? 'projeto salvo' : 'projetos salvos'}</span>
                <span><small>Prontidão média</small><strong>{averageScore}%</strong></span>
                <Link to="/medical#projetos">Ver todos os projetos <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <div className="studio-hub-project-grid">
                {recentProjects.map((project) => {
                  const template = templates.find((item) => item.id === project.templateId) ?? templates[0];
                  const review = reviewProject(project);
                  return (
                    <article className="studio-hub-project-card" key={project.id}>
                      <Link className="studio-hub-project-card__image" to={`/editor/${project.id}`}>
                        <img src={project.profile.photo || template.photo} alt="" />
                        <span>{template.name}</span>
                        <small>{project.contactMode === 'social' ? 'Contato social' : 'Site completo'}</small>
                      </Link>
                      <div className="studio-hub-project-card__body">
                        <div className="studio-hub-project-card__meta"><small>Atualizado em {formatProjectDate(project.updatedAt)}</small><span className={`studio-review-score studio-review-score--${review.status}`} style={{ '--score': `${review.score}%` } as CSSProperties}>{review.score}%</span></div>
                        <h3><Link to={`/editor/${project.id}`}>{project.name}</Link></h3>
                        <p>{[project.profile.clinicName || project.profile.doctorName, project.profile.specialty].filter(Boolean).join(' · ')}</p>
                        <div className="studio-hub-project-card__review"><span>{reviewStatusLabels[review.status]}</span><small>{review.completed} de {review.total} checks concluídos</small></div>
                        <div className="studio-hub-project-card__actions">
                          <Link className="button button--primary button--small" to={`/editor/${project.id}`}>Continuar <ArrowRight size={15} aria-hidden="true" /></Link>
                          <button className="button button--secondary button--small" type="button" onClick={() => setReviewingProject(project)}>Ver revisão</button>
                          <Link className="icon-button" to={`/preview/${project.id}`} target="_blank" aria-label={`Visualizar ${project.name}`}><Monitor size={17} aria-hidden="true" /></Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="studio-hub-empty">
              <span><ClipboardCheck size={28} aria-hidden="true" /></span>
              <div><h3>Seu próximo projeto começa na escolha certa.</h3><p>Entre no Medical Studio, escolha uma base e deixe a revisão automática apontar o que ainda pode ser ajustado.</p></div>
              <ButtonLink to="/medical#modelos">Explorar o Medical Studio <ArrowRight size={16} aria-hidden="true" /></ButtonLink>
            </div>
          )}
        </div>
      </section>

      <dialog
        ref={reviewDialog}
        className="studio-review-dialog"
        aria-labelledby="studio-review-title"
        onClose={() => setReviewingProject(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setReviewingProject(null); }}
      >
        {reviewingProject && activeReview && (
          <div className="studio-review-dialog__panel">
            <header>
              <div><p className="eyebrow">REVISÃO DO PROJETO</p><h2 id="studio-review-title">{reviewingProject.name}</h2></div>
              <button className="icon-button" type="button" aria-label="Fechar revisão" onClick={() => setReviewingProject(null)}><X size={21} aria-hidden="true" /></button>
            </header>
            <div className="studio-review-dialog__overview">
              <span className={`studio-review-score studio-review-score--${activeReview.status} studio-review-score--large`} style={{ '--score': `${activeReview.score}%` } as CSSProperties}>{activeReview.score}%</span>
              <div><strong>{reviewStatusLabels[activeReview.status]}</strong><p>{activeReview.summary}</p><small>{activeReview.criticalIssues} {activeReview.criticalIssues === 1 ? 'ponto essencial' : 'pontos essenciais'} · {activeReview.recommendedIssues} {activeReview.recommendedIssues === 1 ? 'refinamento' : 'refinamentos'}</small></div>
            </div>
            <div className="studio-review-checklist">
              {activeReview.checks.map((check) => (
                <div className={check.complete ? 'is-complete' : ''} key={check.id}>
                  <span>{check.complete ? <CheckCircle2 size={20} aria-hidden="true" /> : <CircleAlert size={20} aria-hidden="true" />}</span>
                  <div><strong>{check.label}</strong><p>{check.detail}</p></div>
                  {check.complete ? <small>Concluído</small> : <Link to={`/editor/${reviewingProject.id}?aba=${check.tab}`}>{check.action} <ArrowUpRight size={14} aria-hidden="true" /></Link>}
                </div>
              ))}
            </div>
            <p className="studio-review-dialog__note">A revisão verifica preenchimento, estrutura, legibilidade e conversão. Não substitui validação clínica, jurídica ou de identidade visual.</p>
            <footer>
              <Link className="button button--secondary" to={`/preview/${reviewingProject.id}`} target="_blank">Visualizar site</Link>
              <Link className="button button--primary" to={`/editor/${reviewingProject.id}`}>Continuar editando <ArrowRight size={16} aria-hidden="true" /></Link>
            </footer>
          </div>
        )}
      </dialog>
    </>
  );
}
