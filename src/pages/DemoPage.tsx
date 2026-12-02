import { ArrowDown, ArrowUpRight, CalendarDays, Check, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Accordion } from '../components/Accordion';
import { ClosingCta } from '../components/ClosingCta';
import { DemoNav } from '../components/DemoNav';
import { NotFoundPage } from './NotFoundPage';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { Seo } from '../components/Seo';
import { SketchfabViewer } from '../components/SketchfabViewer';
import { getSpecialty } from '../data/specialties';

export function DemoPage() {
  const { slug } = useParams();
  const specialty = getSpecialty(slug);
  if (!specialty) return <NotFoundPage />;

  return (
    <div className="demo-page" style={{
      '--demo-accent': specialty.accent,
      '--demo-accent-deep': specialty.accentDeep,
      '--demo-accent-soft': specialty.accentSoft,
    } as React.CSSProperties}>
      <Seo
        title={`${specialty.brand} — demonstração`}
        description={`${specialty.heroTitle} Uma experiência demonstrativa de presença digital para ${specialty.name.toLowerCase()}.`}
        path={`/demos/${specialty.slug}`}
        image={specialty.photo}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: specialty.brand,
          description: specialty.heroDescription,
          inLanguage: 'pt-BR',
          isPartOf: { '@type': 'WebSite', name: 'Vistanology Medical Studio' },
        }}
      />

      <section className="demo-brandbar">
        <div className="container demo-brandbar__inner">
          <Link className="demo-brand" to="/medical" title="Voltar ao Vistanology Medical Studio">
            <span className="demo-brand__mark">{specialty.initials}</span>
            <span><strong>{specialty.brand}</strong><small>{specialty.role}</small></span>
          </Link>
          <span className="demo-label">PROJETO DEMONSTRATIVO</span>
          <a className="demo-brandbar__contact" href="#contato">Fale com o studio <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="demo-hero">
        <div className="container demo-hero__grid">
          <div className="demo-hero__copy">
            <p className="eyebrow">{specialty.name} · cuidado e clareza</p>
            <h1>{specialty.heroTitle}</h1>
            <p className="demo-hero__description">{specialty.heroDescription}</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#contato">Agendar uma conversa <ArrowUpRight size={17} aria-hidden="true" /></a>
              <a className="button button--secondary" href="#servicos">Conhecer serviços <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
            <div className="demo-professional">
              <span className="demo-professional__avatar">{specialty.initials}</span>
              <div><strong>{specialty.professional}</strong><span>{specialty.role}</span></div>
              <span className="demo-professional__line" />
              <p>{specialty.tagline}</p>
            </div>
          </div>
          <div className="demo-hero__visual">
            <div className="demo-portrait">
              <img src={specialty.photo} alt={specialty.photoAlt} width={1200} height={1500} fetchPriority="high" style={{ objectPosition: specialty.photoPosition }} />
              <div className="demo-portrait__overlay" />
              <span className="demo-portrait__badge">IMAGEM ILUSTRATIVA</span>
              <div className="demo-portrait__card">
                <HeartHandshake size={22} aria-hidden="true" />
                <div><strong>Escuta como ponto de partida</strong><span>Uma experiência centrada em você.</span></div>
              </div>
            </div>
            <span className="demo-photo-credit">Foto: {specialty.photoCredit}</span>
          </div>
        </div>
        <div className="container demo-values">
          <span><Check size={16} aria-hidden="true" /> Atendimento humanizado</span>
          <span><Check size={16} aria-hidden="true" /> Informação acessível</span>
          <span><Check size={16} aria-hidden="true" /> Experiência responsiva</span>
          <span><Check size={16} aria-hidden="true" /> Projeto demonstrativo</span>
        </div>
      </section>

      <DemoNav />

      <div id="conteudo">
        <section className="section demo-services" id="servicos">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="Áreas de cuidado"
                title={`${specialty.name} com uma visão completa.`}
                description="Serviços apresentados com linguagem clara, orientações objetivas e espaço para as perguntas que realmente importam."
              />
            </Reveal>
            <div className="service-grid">
              {specialty.services.map((service, index) => {
                const Icon = service.icon;
                return (
                  <Reveal key={service.title} delay={index * 60}>
                    <article className="service-card">
                      <div className="service-card__top"><span><Icon size={24} aria-hidden="true" /></span><small>0{index + 1}</small></div>
                      <h3>{service.title}</h3>
                      <p>{service.description}</p>
                      <a href="#contato">Conversar sobre este serviço <ArrowUpRight size={15} aria-hidden="true" /></a>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section demo-philosophy">
          <div className="container demo-philosophy__grid">
            <Reveal className="demo-philosophy__image">
              <img src={specialty.secondaryPhoto} alt={specialty.secondaryPhotoAlt} width={1200} height={900} loading="lazy" />
              <span>IMAGEM ILUSTRATIVA · {specialty.secondaryPhotoCredit}</span>
            </Reveal>
            <Reveal className="demo-philosophy__copy" delay={100}>
              <p className="eyebrow">Nossa abordagem</p>
              <h2>{specialty.tagline}</h2>
              <p>
                A experiência digital acompanha o mesmo princípio do cuidado: começa pela escuta, organiza o contexto e transforma informação em próximos passos compreensíveis.
              </p>
              <div className="philosophy-points">
                <div><span>01</span><p><strong>Contexto antes da conclusão.</strong> Cada história é considerada em sua totalidade.</p></div>
                <div><span>02</span><p><strong>Clareza sem simplificação.</strong> Explicações acessíveis preservam o rigor.</p></div>
                <div><span>03</span><p><strong>Presença em cada etapa.</strong> O paciente sabe o que esperar e onde buscar orientação.</p></div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section demo-model-section">
          <div className="container">
            <div className="demo-model-section__heading">
              <SectionHeading
                eyebrow="Explore em 3D"
                title="Uma nova camada de conhecimento."
                description={specialty.model.description}
                light
              />
              <p><ShieldCheck size={18} aria-hidden="true" /> Conteúdo educativo. Sem finalidade diagnóstica.</p>
            </div>
            <Reveal><SketchfabViewer model={specialty.model} /></Reveal>
          </div>
        </section>

        <section className="section demo-journey">
          <div className="container">
            <SectionHeading
              eyebrow="Como funciona"
              title="Um percurso simples, do primeiro contato ao acompanhamento."
              description="A navegação explica a experiência antes da consulta e reduz dúvidas em cada etapa."
              align="center"
            />
            <div className="journey-grid">
              {specialty.steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 80}>
                  <article>
                    <span className="journey-grid__number">0{index + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <div className="demo-practical-info">
              <div><CalendarDays size={20} aria-hidden="true" /><span><strong>Agendamento</strong>Fluxo demonstrativo, sem reserva real.</span></div>
              <div><MapPin size={20} aria-hidden="true" /><span><strong>Localização</strong>Conteúdo ilustrativo para apresentar a clínica.</span></div>
              <div><ShieldCheck size={20} aria-hidden="true" /><span><strong>Privacidade</strong>Nenhum dado clínico é coletado.</span></div>
            </div>
          </div>
        </section>

        <section className="section section--soft demo-faq">
          <div className="container demo-faq__grid">
            <SectionHeading
              eyebrow="Perguntas frequentes"
              title="Respostas claras também fazem parte do cuidado."
              description="Este conteúdo demonstra como antecipar dúvidas comuns com transparência e responsabilidade."
            />
            <Accordion items={specialty.faqs} />
          </div>
        </section>

        <section className="demo-disclaimer">
          <div className="container">
            <p>
              <strong>Aviso:</strong> esta é uma demonstração de design e comunicação. {specialty.brand} e {specialty.professional} são fictícios. O conteúdo não substitui avaliação, diagnóstico ou tratamento profissional.
            </p>
          </div>
        </section>
      </div>

      <div id="contato"><ClosingCta /></div>
    </div>
  );
}
