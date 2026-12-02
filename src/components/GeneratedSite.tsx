import { Menu, MessageCircle, Phone } from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import type { CSSProperties } from 'react';
import type { SiteProject } from '../data/studio';
import { readableForeground } from '../lib/color';
import { generatedSiteStyles } from '../lib/generatedSiteStyles';
import { resolveSiteContacts } from '../lib/siteContacts';
import { professionalInitials } from '../lib/sitePresentation';

function resolvePrimaryCta(label: string, hasWhatsapp: boolean, hasInstagram: boolean, hasPhone: boolean) {
  const value = label.trim();
  const mentionsUnavailableChannel = (!hasWhatsapp && /\bwhats\s*app\b/i.test(value))
    || (!hasInstagram && /\binstagram\b/i.test(value))
    || (!hasPhone && /\b(?:ligar|ligue|telefone)\b/i.test(value));

  if (value && !mentionsUnavailableChannel) return value;
  if (hasWhatsapp) return 'Conversar no WhatsApp';
  if (hasInstagram) return 'Conversar no Instagram';
  if (hasPhone) return 'Ligar agora';
  return 'Saiba mais';
}

function resolveSocialFaqAnswer(answer: string, hasWhatsapp: boolean, hasInstagram: boolean) {
  if (hasWhatsapp && hasInstagram) return answer;
  if (hasWhatsapp) return answer.replace(/\bInstagram\b/gi, 'WhatsApp');
  if (hasInstagram) return answer.replace(/\bWhatsApp\b/gi, 'Instagram');
  return answer.replace(/\b(?:WhatsApp|Instagram)\b/gi, 'contato direto');
}

export function GeneratedSite({ project, embedded = false }: { project: SiteProject; embedded?: boolean }) {
  const { profile, content, contact, sections, theme, appearance } = project;
  const business = project.segment === 'business';
  const noun = business ? 'trabalho' : 'atendimento';
  const { social, instagram, whatsappUrl, phoneUrl, instagramUrl, contactUrl } = resolveSiteContacts(project);
  const brand = profile.clinicName || profile.doctorName;
  const primaryUrl = contactUrl || (sections.contact ? '#contato' : '#inicio');
  const primaryLabel = resolvePrimaryCta(content.primaryCta, Boolean(whatsappUrl), Boolean(instagramUrl), Boolean(phoneUrl));
  const socialChannels = [whatsappUrl ? 'WhatsApp' : '', instagramUrl ? 'Instagram' : ''].filter(Boolean);
  const contactDescription = social
    ? socialChannels.length > 0
      ? `Chame ${brand} no ${socialChannels.join(' ou ')} para entender o ${noun} e esclarecer suas dúvidas.`
      : `Conheça ${brand} e saiba mais sobre o ${noun}. Os canais de contato estão em edição.`
    : `Fale com ${brand} para entender o ${noun} e esclarecer suas dúvidas.`;
  const floatingUrl = contactUrl;
  const hasContactDetails = Boolean(whatsappUrl || phoneUrl || instagramUrl || (social ? contact.city : contact.email || contact.address));
  const floatingKind = whatsappUrl ? 'whatsapp' : instagramUrl ? 'instagram' : 'phone';
  const MainContainer = embedded ? 'div' : 'main';
  const style = {
    '--site-accent': theme.accent,
    '--site-deep': theme.deep,
    '--site-soft': theme.soft,
    '--site-on-deep': readableForeground(theme.deep),
    '--site-on-accent': readableForeground(theme.accent),
  } as CSSProperties;
  const navigation = [
    sections.services ? { href: '#servicos', label: 'Serviços' } : null,
    sections.about ? { href: '#sobre', label: 'Sobre' } : null,
    sections.faq ? { href: '#duvidas', label: 'Dúvidas' } : null,
    sections.contact ? { href: '#contato', label: 'Contato' } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <div className={`generated-site generated-site--${project.templateId} gs-hero--${appearance.heroLayout} gs-photo--${appearance.photoShape} gs-services--${appearance.serviceStyle}${appearance.showHeroBadge ? '' : ' gs-hero--no-badge'}`} style={style}>
      <style>{generatedSiteStyles}</style>
      <header className="gs-nav">
        <div className="gs-shell gs-nav__inner">
          <a className="gs-brand" href="#inicio" title={`${brand} — início`}>
            <span className="gs-brand__mark" aria-hidden="true">{professionalInitials(profile.doctorName || brand)}</span>
            <span><strong>{brand}</strong><small>{profile.specialty}</small></span>
          </a>
          <nav className="gs-nav__links" aria-label="Navegação do site">
            {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          {sections.contact && <a className="gs-nav__cta" href={primaryUrl}>{primaryLabel}</a>}
          <details className="gs-nav__menu">
            <summary aria-label="Abrir menu de navegação"><Menu size={18} aria-hidden="true" /><span>Menu</span></summary>
            <div className="gs-nav__menu-panel">
              <nav className="gs-nav__mobile-links" aria-label="Navegação móvel">
                {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
              </nav>
              <a className="gs-nav__cta gs-nav__menu-cta" href={primaryUrl}>{primaryLabel}</a>
            </div>
          </details>
        </div>
      </header>

      <MainContainer id="inicio">
        <section className="gs-hero" aria-labelledby="site-hero-title">
          <div className="gs-shell gs-hero__grid">
            <div className="gs-hero__copy">
              <p className="gs-kicker">{profile.specialty} · {profile.role}</p>
              <h1 id="site-hero-title">{content.heroTitle}</h1>
              <p className="gs-hero__description">{content.heroDescription}</p>
              <div className="gs-hero__actions">
                <a className="gs-button" href={primaryUrl}>{primaryLabel} <span aria-hidden="true">↗</span></a>
                {sections.services && <a className="gs-button gs-button--ghost" href="#servicos">Conhecer serviços</a>}
              </div>
              <p className="gs-hero__note">{content.tagline}</p>
            </div>
            <div className="gs-hero__visual">
              <div className="gs-hero__photo-wrap">
                <img className="gs-hero__photo" src={profile.photo} alt={profile.photoAlt} />
                {appearance.showHeroBadge && (
                  <div className="gs-hero__badge">
                    <div><small>{profile.doctorName}</small><strong>{content.tagline}</strong></div>
                    <span aria-hidden="true">+</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {sections.highlights && content.highlights.length > 0 && (
          <div className="gs-strip" aria-label="Diferenciais do atendimento">
            <div className="gs-shell gs-strip__inner">
              {content.highlights.map((highlight) => (
                <span className="gs-strip__item" key={highlight.id}>
                  <strong>{highlight.title}</strong>
                  <small>{highlight.description}</small>
                </span>
              ))}
            </div>
          </div>
        )}

        {sections.services && content.services.length > 0 && (
          <section className="gs-section" id="servicos" aria-labelledby="services-title">
            <div className="gs-shell">
              <div className="gs-section__heading">
                <p className="gs-kicker">{business ? 'O que fazemos' : 'Áreas de atendimento'}</p>
                <h2 id="services-title">Como posso ajudar você.</h2>
                <p>{business ? 'Conheça os principais serviços e encontre a solução que faz sentido para o seu objetivo.' : 'Conheça os principais serviços e encontre o cuidado que faz sentido para o seu momento.'}</p>
              </div>
              <div className="gs-services">
                {content.services.map((service, index) => (
                  <article className="gs-service" key={service.id}>
                    <span className="gs-service__number">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {sections.about && (
          <section className="gs-section gs-section--soft" id="sobre" aria-labelledby="about-title">
            <div className="gs-shell gs-about__grid">
              <img className="gs-about__photo" src={profile.photo} alt={profile.photoAlt} loading="lazy" />
              <div>
                <p className="gs-kicker">{profile.doctorName}</p>
                <h2 id="about-title">{content.aboutTitle}</h2>
                <p>{content.aboutText}</p>
                <div className="gs-signature">
                  <span className="gs-signature__mark">{professionalInitials(profile.doctorName)}</span>
                  <span><strong>{profile.doctorName}</strong><small>{profile.role} · {profile.specialty}</small></span>
                </div>
              </div>
            </div>
          </section>
        )}

        {sections.faq && content.faqs.length > 0 && (
          <section className="gs-section" id="duvidas" aria-labelledby="faq-title">
            <div className="gs-shell gs-faq">
              <div><p className="gs-kicker">Perguntas frequentes</p><h2 id="faq-title">Respostas antes do primeiro contato.</h2></div>
              <div>
                {content.faqs.map((faq) => (
                  <details className="gs-faq__item" data-faq-id={faq.id} key={faq.id}>
                    <summary>{faq.question}</summary>
                    <p>{social ? resolveSocialFaqAnswer(faq.answer, Boolean(whatsappUrl), Boolean(instagramUrl)) : faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {sections.contact && (
          <section className="gs-contact" id="contato" aria-labelledby="contact-title">
            <div className="gs-shell gs-contact__grid">
              <div>
                <p className="gs-kicker">Vamos conversar</p>
                <h2 id="contact-title">O próximo passo pode começar aqui.</h2>
                <p>{contactDescription}</p>
                {contactUrl && <a className="gs-button" href={contactUrl} target={contactUrl === phoneUrl ? undefined : '_blank'} rel={contactUrl === phoneUrl ? undefined : 'noreferrer'}>{whatsappUrl ? 'Conversar no WhatsApp' : instagramUrl ? 'Conversar no Instagram' : 'Ligar agora'} <span aria-hidden="true">↗</span></a>}
              </div>
              <div className="gs-contact__card">
                {phoneUrl && <div className="gs-contact__row"><small>Telefone</small><a href={phoneUrl}>{contact.phone}</a></div>}
                {whatsappUrl && <div className="gs-contact__row"><small>WhatsApp</small><a href={whatsappUrl} target="_blank" rel="noreferrer">{contact.whatsapp}</a></div>}
                {!social && contact.email && <div className="gs-contact__row"><small>E-mail</small><a href={`mailto:${contact.email}`}>{contact.email}</a></div>}
                {!social && contact.address && <div className="gs-contact__row"><small>Localização</small><strong>{[contact.address, contact.city].filter(Boolean).join(' · ')}</strong></div>}
                {instagramUrl && <div className="gs-contact__row"><small>Instagram</small><a href={instagramUrl} target="_blank" rel="noreferrer">@{instagram}</a></div>}
                {social && contact.city && <div className="gs-contact__row"><small>Atendimento</small><strong>{contact.city}</strong></div>}
                {!hasContactDetails && <div className="gs-contact__row"><small>Contato</small><strong>Informações de contato em edição</strong></div>}
              </div>
            </div>
          </section>
        )}
      </MainContainer>

      <footer className="gs-footer">
        <div className="gs-shell gs-footer__inner">
          <strong>{brand}</strong>
          <span>© {new Date().getFullYear()} · {profile.specialty}</span>
        </div>
      </footer>

      {sections.floatingContact && floatingUrl && (
        <a
          className={`gs-floating-contact gs-floating-contact--${floatingKind}`}
          href={floatingUrl}
          target={floatingKind === 'phone' ? undefined : '_blank'}
          rel={floatingKind === 'phone' ? undefined : 'noreferrer'}
          aria-label={floatingKind === 'whatsapp' ? 'Falar no WhatsApp' : floatingKind === 'instagram' ? 'Falar no Instagram' : 'Ligar agora'}
        >
          {floatingKind === 'whatsapp' ? <MessageCircle size={20} aria-hidden="true" /> : floatingKind === 'instagram' ? <InstagramIcon width={20} height={20} /> : <Phone size={20} aria-hidden="true" />}
          <span>{floatingKind === 'whatsapp' ? 'WhatsApp' : floatingKind === 'instagram' ? 'Instagram' : 'Ligar'}</span>
        </a>
      )}
    </div>
  );
}
