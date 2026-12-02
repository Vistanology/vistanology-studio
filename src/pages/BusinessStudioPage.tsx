import { ArrowRight, ArrowUpRight, Briefcase, Check, Copy, FileUp, Globe2, LayoutTemplate, MessageCircle, Monitor, MousePointer2, Search, Share2, Smartphone, Trash2, Wand2, type LucideIcon } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { InstagramIcon } from '../components/InstagramIcon';
import { Seo } from '../components/Seo';
import { businessPresetCategories, businessSocialPresets, businessSpecialtyPresets, templates, type SiteTemplate } from '../data/studio';
import { usePresetCatalog } from '../hooks/usePresetCatalog';
import { useProjectLibrary } from '../hooks/useProjectLibrary';
import { publicAsset } from '../lib/assets';
import { formatProjectDate } from '../lib/sitePresentation';

const DEFAULT_COMPLETE = 'neg-restaurante-autoral';
const DEFAULT_SOCIAL = 'neg-chef-em-casa-social';

const studioExtras: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Search, title: 'SEO pronto para busca', text: 'Título, descrição, dados estruturados e endereço canônico no HTML exportado.' },
  { icon: Share2, title: 'Cartão social profissional', text: 'Imagem 1200 × 630 com a identidade do seu negócio para divulgar no Instagram e WhatsApp.' },
  { icon: MessageCircle, title: 'Contato sem complicação', text: 'WhatsApp com mensagem inicial ou Instagram como alternativa para autônomos e pequenos negócios.' },
  { icon: Globe2, title: 'GitHub Pages + domínio', text: 'Publique o Studio gratuitamente e conecte um domínio próprio quando quiser.' },
];

function TemplateThumbnail({ template, index }: { template: SiteTemplate; index: number }) {
  const preset = businessSpecialtyPresets[index % businessSpecialtyPresets.length];
  return (
    <div className={`template-thumbnail template-thumbnail--${template.id}`} aria-hidden="true">
      <div className="template-thumbnail__nav">
        <span className="template-thumbnail__mark">{preset.doctorName.split(' ').at(-1)?.[0]}</span>
        <strong>{preset.clinicName}</strong>
        <span>Contato</span>
      </div>
      <div className="template-thumbnail__hero">
        <div>
          <small>{preset.name} · {preset.role}</small>
          <h3>{preset.heroTitle}</h3>
          <p>{preset.tagline}</p>
          <span className="template-thumbnail__button">Solicitar proposta ↗</span>
        </div>
        <img src={preset.photo} alt="" />
      </div>
      <div className="template-thumbnail__strip"><span>Método</span><span>Clareza</span><span>Confiança</span></div>
    </div>
  );
}

export function BusinessStudioPage() {
  const [searchParams] = useSearchParams();
  const requestedArea = searchParams.get('area');
  const initialArea = businessPresetCategories.find((category) => category.id === requestedArea)?.id ?? 'all';
  const specialtyCatalog = usePresetCatalog(businessSpecialtyPresets, businessPresetCategories, initialArea);
  const socialCatalog = usePresetCatalog(businessSocialPresets, businessPresetCategories, initialArea);
  const { projects: allProjects, fileInput, error: importError, importFile, remove, duplicate } = useProjectLibrary();
  const projects = allProjects.filter((project) => project.segment === 'business');

  return (
    <>
      <Seo
        title="Studio de sites para negócios e serviços"
        description="Crie sites profissionais para restaurantes, estúdios, escritórios, lojas e autônomos com modelos editáveis, WhatsApp, Instagram, SEO e exportação em HTML. Sem programação."
        path="/business"
        schema={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Vistanology Business Studio', applicationCategory: 'DesignApplication', inLanguage: 'pt-BR' }}
      />

      <section className="studio-home-hero">
        <div className="container studio-home-hero__grid">
          <div className="studio-home-hero__copy">
            <p className="eyebrow"><span className="status-dot" /> VISTANOLOGY BUSINESS STUDIO</p>
            <h1>Seu negócio merece um site <em>à altura.</em></h1>
            <p>Para restaurantes, estúdios, escritórios, lojas e profissionais autônomos. Escolha uma base do seu setor, coloque seus dados e apareça com a sua cara.</p>
            <div className="hero-actions">
              <ButtonLink to={`/editor/novo?template=editorial&profissao=${DEFAULT_COMPLETE}`}>Criar meu site</ButtonLink>
              <ButtonLink to="#modelos" variant="secondary">Explorar modelos</ButtonLink>
            </div>
            <div className="studio-home-hero__benefits">
              <span><Check size={15} aria-hidden="true" /> Sem programação</span>
              <span><Check size={15} aria-hidden="true" /> Salvo no navegador</span>
              <span><Check size={15} aria-hidden="true" /> Exportação completa</span>
            </div>
          </div>

          <div className="studio-home-hero__visual">
            <div className="home-browser-preview">
              <div className="home-browser-preview__bar"><span /><span /><span /><small>seunegocio.com.br</small></div>
              <div className="home-browser-preview__page">
                <div className="home-browser-preview__nav"><strong>ATLIÊ DELRIO</strong><span>Serviços&nbsp;&nbsp; Sobre&nbsp;&nbsp; Contato</span></div>
                <div className="home-browser-preview__hero">
                  <div><small>ARQUITETURA · CLAREZA E MÉTODO</small><h2>Seu projeto com função, estética e orçamento real.</h2><p>Um estúdio que traduz o seu jeito de morar.</p><span>Solicitar proposta ↗</span></div>
                  <img src={publicAsset('/images/business/business-arquitetura-01.jpg')} alt="Ambiente de projeto de arquitetura" />
                </div>
                <div className="home-browser-preview__cards"><span>Projeto arquitetônico</span><span>Design de interiores</span><span>Acompanhamento de obra</span></div>
              </div>
            </div>
            <div className="studio-home-hero__float"><MousePointer2 size={18} aria-hidden="true" /><span><strong>Edite e veja na hora</strong><small>Conteúdo, cores e layout</small></span></div>
          </div>
        </div>
        <div className="container studio-home-stats">
          <div><strong>{String(templates.length).padStart(2, '0')}</strong><span>modelos de landing</span></div>
          <div><strong>{businessSpecialtyPresets.length + businessSocialPresets.length}</strong><span>setores e serviços</span></div>
          <div><strong>100%</strong><span>personalizável</span></div>
          <div><strong>HTML</strong><span>pronto para publicar</span></div>
        </div>
      </section>

      <section className="section studio-library" id="modelos">
        <div className="container">
          <div className="section-topline">
            <div><p className="eyebrow">Escolha sua estrutura</p><h2>Quatro bases. Infinitas possibilidades.</h2><p>Cada modelo já vem com seções, hierarquia e comportamento responsivo. Depois é só deixar com a cara do seu negócio.</p></div>
            <span className="studio-library__hint"><LayoutTemplate size={17} aria-hidden="true" /> Todos os modelos são editáveis</span>
          </div>
          <div className="template-grid">
            {templates.map((template, index) => (
              <article className="template-card" key={template.id}>
                <div className="template-card__preview">
                  <TemplateThumbnail template={template} index={index} />
                </div>
                <div className="template-card__body">
                  <div><span className="template-card__number">0{index + 1}</span><h3>{template.name}</h3></div>
                  <p>{template.description}</p>
                  <small>{template.bestFor}</small>
                  <Link className="button button--secondary button--full" to={`/editor/novo?template=${template.id}&profissao=${DEFAULT_COMPLETE}`}>Usar este modelo <ArrowUpRight size={16} aria-hidden="true" /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft studio-specialties" id="servicos">
        <div className="container">
          <div className="studio-specialties__top">
            <div><p className="eyebrow">Comece pelo seu setor</p><h2>A base certa para cada negócio.</h2><p>{businessSpecialtyPresets.length} setores com textos, serviços, cores e FAQs próprios. Você pode mudar tudo depois — inclusive criar um novo.</p></div>
            <label className="studio-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Buscar setor ou serviço</span><input value={specialtyCatalog.query} onChange={(event) => specialtyCatalog.setQuery(event.target.value)} placeholder="Buscar setor ou serviço" /></label>
          </div>
          <div className="studio-catalog-toolbar">
            <div className="studio-catalog-filters" role="group" aria-label="Filtrar setores por área">
              <button className={`studio-catalog-filter${specialtyCatalog.category === 'all' ? ' is-active' : ''}`} type="button" aria-pressed={specialtyCatalog.category === 'all'} onClick={() => specialtyCatalog.setCategory('all')}>Todos <span>{businessSpecialtyPresets.length}</span></button>
              {specialtyCatalog.categories.map((category) => (
                <button className={`studio-catalog-filter${specialtyCatalog.category === category.id ? ' is-active' : ''}`} type="button" aria-pressed={specialtyCatalog.category === category.id} key={category.id} onClick={() => specialtyCatalog.setCategory(category.id)}>
                  {category.label} <span>{specialtyCatalog.categoryCounts[category.id]}</span>
                </button>
              ))}
            </div>
            <p className="studio-catalog-results" aria-live="polite">{specialtyCatalog.filteredPresets.length} {specialtyCatalog.filteredPresets.length === 1 ? 'base encontrada' : 'bases encontradas'}</p>
          </div>
          <div className="specialty-preset-grid">
            {specialtyCatalog.visiblePresets.map((preset) => (
              <Link className="specialty-preset" key={preset.id} to={`/editor/novo?template=editorial&profissao=${preset.id}`}>
                <span className="specialty-preset__dot" style={{ background: preset.theme.accent }} />
                <span><strong>{preset.name}</strong><small>{preset.role}</small></span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
          {specialtyCatalog.hasMore && (
            <div className="studio-catalog-more">
              <button className="button button--secondary" type="button" onClick={specialtyCatalog.showMore}>
                Mostrar mais bases <span>+{specialtyCatalog.remaining}</span>
              </button>
              <p>Exibindo {specialtyCatalog.visibleCount} de {specialtyCatalog.filteredPresets.length}</p>
            </div>
          )}
          {specialtyCatalog.filteredPresets.length === 0 && <p className="studio-empty">Nenhuma base encontrada. Tente outro termo, escolha outra área ou crie o projeto e digite um serviço personalizado no editor.</p>}
        </div>
      </section>

      <section className="section section--dark studio-social" id="contato-social">
        <div className="container">
          <div className="studio-social__intro">
            <div>
              <p className="eyebrow">Só WhatsApp e Instagram</p>
              <h2>Seu trabalho merece um site. Sem complicação.</h2>
              <p>{businessSocialPresets.length} serviços autônomos prontos para quem atende por conta própria. O modo rápido deixa telefone fixo, e-mail e endereço fora do site.</p>
            </div>
            <div className="studio-social__summary">
              <span><MessageCircle size={17} aria-hidden="true" /> WhatsApp</span>
              <span><InstagramIcon width={17} height={17} /> Instagram</span>
              <small>Nome, serviço, foto e contato. O resto já vem pronto.</small>
            </div>
          </div>
          <div className="studio-catalog-toolbar studio-catalog-toolbar--dark">
            <label className="studio-search studio-search--dark"><Search size={17} aria-hidden="true" /><span className="sr-only">Buscar serviço</span><input value={socialCatalog.query} onChange={(event) => socialCatalog.setQuery(event.target.value)} placeholder="Buscar serviço ou atividade" /></label>
            <div className="studio-catalog-filters" role="group" aria-label="Filtrar serviços por área">
              <button className={`studio-catalog-filter${socialCatalog.category === 'all' ? ' is-active' : ''}`} type="button" aria-pressed={socialCatalog.category === 'all'} onClick={() => socialCatalog.setCategory('all')}>Todos <span>{businessSocialPresets.length}</span></button>
              {socialCatalog.categories.map((category) => (
                <button className={`studio-catalog-filter${socialCatalog.category === category.id ? ' is-active' : ''}`} type="button" aria-pressed={socialCatalog.category === category.id} key={category.id} onClick={() => socialCatalog.setCategory(category.id)}>
                  {category.label} <span>{socialCatalog.categoryCounts[category.id]}</span>
                </button>
              ))}
            </div>
            <p className="studio-catalog-results" aria-live="polite">{socialCatalog.filteredPresets.length} {socialCatalog.filteredPresets.length === 1 ? 'serviço encontrado' : 'serviços encontrados'}</p>
          </div>
          <div className="studio-social__grid">
            {socialCatalog.visiblePresets.map((preset) => {
              const presetIndex = businessSocialPresets.findIndex((item) => item.id === preset.id);
              return (
                <Link className="social-profession-card" key={preset.id} to={`/editor/novo?template=minimal&profissao=${preset.id}&modo=social`}>
                  <div className="social-profession-card__image">
                    <img src={preset.photo} alt="" loading="lazy" />
                    <span>{String(presetIndex + 1).padStart(2, '0')}</span>
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </div>
                  <div className="social-profession-card__body">
                    <small>{preset.role}</small>
                    <h3>{preset.name}</h3>
                    <p>{preset.tagline}</p>
                    <span>Exemplo fictício: {preset.doctorName}</span>
                  </div>
                </Link>
              );
            })}
          </div>
          {socialCatalog.hasMore && (
            <div className="studio-catalog-more">
              <button className="button button--secondary" type="button" onClick={socialCatalog.showMore}>
                Mostrar mais serviços <span>+{socialCatalog.remaining}</span>
              </button>
              <p>Exibindo {socialCatalog.visibleCount} de {socialCatalog.filteredPresets.length}</p>
            </div>
          )}
          {socialCatalog.filteredPresets.length === 0 && <p className="studio-empty studio-empty--dark">Nenhum serviço encontrado. Tente outro termo, escolha outra área ou crie um projeto personalizado.</p>}
          <p className="studio-social__note">Os nomes, textos e identidades acima são exemplos fictícios. Nenhum perfil ou contato real está vinculado.</p>
        </div>
      </section>

      <section className="section studio-extras" id="extras">
        <div className="container">
          <div className="section-topline">
            <div><p className="eyebrow">Valor incluído</p><h2>Extras que fazem o site trabalhar mais.</h2><p>Recursos de apresentação, conversão e publicação que já vêm prontos — sem plugins pagos e sem mensalidade.</p></div>
            <span className="studio-library__hint"><Check size={17} aria-hidden="true" /> Inclusos em todos os modelos</span>
          </div>
          <div className="studio-extras__grid">
            {studioExtras.map(({ icon: Icon, title, text }, index) => (
              <article className={index === 3 ? 'studio-extras__feature studio-extras__feature--dark' : 'studio-extras__feature'} key={title}>
                <span><Icon size={22} aria-hidden="true" /></span>
                <small>0{index + 1}</small>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section studio-projects" id="projetos">
        <div className="container">
          <div className="section-topline">
            <div><p className="eyebrow">Seu espaço</p><h2>Projetos salvos.</h2><p>Seus sites ficam salvos neste navegador. Volte quando quiser, duplique uma base ou exporte o projeto editável.</p></div>
            <div className="studio-projects__actions">
              <input ref={fileInput} className="sr-only" type="file" accept="application/json,.json" aria-label="Selecionar projeto JSON" onChange={(event) => importFile(event.target.files?.[0])} />
              <button className="button button--secondary" type="button" onClick={() => fileInput.current?.click()}><FileUp size={16} aria-hidden="true" /> Importar projeto</button>
              <ButtonLink to={`/editor/novo?profissao=${DEFAULT_COMPLETE}`}>Novo projeto</ButtonLink>
            </div>
          </div>
          {importError && <p className="form-note form-note--error" role="alert">{importError}</p>}
          {projects.length > 0 ? (
            <div className="project-grid">
              {projects.map((project) => {
                const template = templates.find((item) => item.id === project.templateId) ?? templates[0];
                return (
                  <article className="project-card" key={project.id}>
                    <Link className="project-card__image" to={`/editor/${project.id}`}><img src={project.profile.photo} alt="" /><span>{template.name}</span></Link>
                    <div className="project-card__body">
                      <small>Atualizado em {formatProjectDate(project.updatedAt)}</small>
                      <h3>{project.name}</h3>
                      <p>{[project.profile.clinicName || project.profile.doctorName, project.profile.specialty].filter(Boolean).join(' · ')}</p>
                      <div className="project-card__actions">
                        <Link className="button button--primary button--small" to={`/editor/${project.id}`}>Editar <ArrowRight size={15} aria-hidden="true" /></Link>
                        <Link className="icon-button" to={`/preview/${project.id}`} target="_blank" aria-label={`Visualizar ${project.name}`}><Monitor size={17} aria-hidden="true" /></Link>
                        <button className="icon-button" type="button" onClick={() => duplicate(project)} aria-label={`Duplicar ${project.name}`}><Copy size={17} aria-hidden="true" /></button>
                        <button className="icon-button icon-button--danger" type="button" onClick={() => remove(project)} aria-label={`Excluir ${project.name}`}><Trash2 size={17} aria-hidden="true" /></button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="studio-empty-projects">
              <span><Briefcase size={28} aria-hidden="true" /></span>
              <h3>Seu primeiro site está a alguns cliques.</h3>
              <p>Escolha um modelo e um setor do seu negócio. Nada é perdido: o projeto fica salvo automaticamente.</p>
              <ButtonLink to={`/editor/novo?template=editorial&profissao=${DEFAULT_COMPLETE}`}><Wand2 size={16} aria-hidden="true" /> Começar agora</ButtonLink>
            </div>
          )}
        </div>
      </section>

      <section className="section section--dark studio-how" id="como-funciona">
        <div className="container">
          <div className="studio-how__intro"><p className="eyebrow">Simples de verdade</p><h2>Do modelo ao site em três passos.</h2></div>
          <div className="studio-how__grid">
            {[
              ['01', 'Escolha a base', 'Comece por um modelo e pelo setor do seu negócio. O conteúdo sugerido já está pronto.'],
              ['02', 'Coloque os dados', 'Troque nome, foto, textos, serviços, cores e contatos. A prévia muda enquanto você edita.'],
              ['03', 'Exporte e publique', 'Baixe um HTML autônomo ou o projeto editável para continuar depois.'],
            ].map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
          <div className="studio-how__devices"><span><Monitor size={17} aria-hidden="true" /> Desktop</span><span><Smartphone size={17} aria-hidden="true" /> Mobile</span><span><Check size={17} aria-hidden="true" /> Sem código</span></div>
        </div>
      </section>
    </>
  );
}
