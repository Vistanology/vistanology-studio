import type { SiteProject } from '../data/studio';
import { contrastRatio } from './color';
import { hasValidContact, isProjectSeoComplete, SEO_DESCRIPTION_MAX_LENGTH, SEO_DESCRIPTION_MIN_LENGTH, SEO_TITLE_MAX_LENGTH, SEO_TITLE_MIN_LENGTH } from './projectQuality';

export type ProjectReviewTab = 'content' | 'appearance' | 'sections' | 'seo';
export type ProjectReviewSeverity = 'critical' | 'recommended';

export type ProjectReviewCheck = {
  id: string;
  label: string;
  detail: string;
  complete: boolean;
  tab: ProjectReviewTab;
  action: string;
  weight: number;
  severity: ProjectReviewSeverity;
};

export type ProjectReview = {
  score: number;
  completed: number;
  total: number;
  criticalIssues: number;
  recommendedIssues: number;
  status: 'ready' | 'attention' | 'incomplete';
  summary: string;
  checks: ProjectReviewCheck[];
};

function hasMinimumLength(value: string, minimum: number) {
  return value.trim().length >= minimum;
}

export function reviewProject(project: SiteProject): ProjectReview {
  const social = project.contactMode === 'social';
  const hasContact = hasValidContact(project);
  const servicesComplete = !project.sections.services || (
    project.content.services.length >= 2
    && project.content.services.every((service) => hasMinimumLength(service.title, 3) && hasMinimumLength(service.description, 30))
  );
  const aboutComplete = !project.sections.about || (
    hasMinimumLength(project.content.aboutTitle, 8) && hasMinimumLength(project.content.aboutText, 120)
  );
  const highlightsComplete = !project.sections.highlights || (
    project.content.highlights.length >= 3
    && project.content.highlights.every((highlight) => hasMinimumLength(highlight.title, 3) && hasMinimumLength(highlight.description, 20))
  );
  const faqComplete = !project.sections.faq || (
    project.content.faqs.length >= 3
    && project.content.faqs.every((faq) => hasMinimumLength(faq.question, 8) && hasMinimumLength(faq.answer, 35))
  );
  const seoComplete = isProjectSeoComplete(project);
  const contrastComplete = contrastRatio(project.theme.deep, project.theme.soft) >= 4.5
    && contrastRatio(project.theme.deep, '#fffdf9') >= 4.5;
  const conversionComplete = (project.sections.contact || project.sections.floatingContact)
    && (project.sections.services || project.sections.about || project.sections.highlights);

  const checks: ProjectReviewCheck[] = [
    {
      id: 'identity',
      label: 'Identidade profissional',
      detail: 'Nome, cargo e especialidade preenchidos.',
      complete: Boolean(project.profile.doctorName.trim() && project.profile.role.trim() && project.profile.specialty.trim()),
      tab: 'content',
      action: 'Revisar identidade',
      weight: 8,
      severity: 'critical',
    },
    {
      id: 'story',
      label: 'Mensagem principal',
      detail: 'Título com pelo menos 12 caracteres e descrição com pelo menos 70.',
      complete: hasMinimumLength(project.content.heroTitle, 12) && hasMinimumLength(project.content.heroDescription, 70),
      tab: 'content',
      action: 'Revisar conteúdo',
      weight: 10,
      severity: 'critical',
    },
    {
      id: 'cta',
      label: 'Chamada para ação',
      detail: 'O botão principal tem um texto claro e convidativo.',
      complete: hasMinimumLength(project.content.primaryCta, 3),
      tab: 'content',
      action: 'Ajustar botão',
      weight: 5,
      severity: 'critical',
    },
    {
      id: 'photo',
      label: 'Fotografia e descrição',
      detail: 'Retrato definido e texto alternativo com pelo menos 12 caracteres.',
      complete: Boolean(project.profile.photo.trim()) && hasMinimumLength(project.profile.photoAlt, 12),
      tab: 'content',
      action: 'Revisar fotografia',
      weight: 8,
      severity: 'critical',
    },
    {
      id: 'services',
      label: project.sections.services ? 'Serviços apresentados' : 'Seção de serviços',
      detail: project.sections.services ? 'Ao menos dois serviços com título e descrição completos.' : 'Seção desativada intencionalmente.',
      complete: servicesComplete,
      tab: 'content',
      action: 'Revisar serviços',
      weight: 12,
      severity: 'critical',
    },
    {
      id: 'about',
      label: project.sections.about ? 'Apresentação profissional' : 'Seção sobre',
      detail: project.sections.about ? 'Título e texto com profundidade suficiente para apresentar a abordagem.' : 'Seção desativada intencionalmente.',
      complete: aboutComplete,
      tab: 'content',
      action: 'Revisar apresentação',
      weight: 8,
      severity: 'recommended',
    },
    {
      id: 'highlights',
      label: project.sections.highlights ? 'Diferenciais do atendimento' : 'Seção de diferenciais',
      detail: project.sections.highlights ? 'Três diferenciais com título e descrição preenchidos.' : 'Seção desativada intencionalmente.',
      complete: highlightsComplete,
      tab: 'content',
      action: 'Revisar diferenciais',
      weight: 6,
      severity: 'recommended',
    },
    {
      id: 'faq',
      label: project.sections.faq ? 'Perguntas frequentes' : 'Seção de dúvidas',
      detail: project.sections.faq ? 'Três perguntas com respostas claras e completas.' : 'Seção desativada intencionalmente.',
      complete: faqComplete,
      tab: 'content',
      action: 'Revisar perguntas',
      weight: 6,
      severity: 'recommended',
    },
    {
      id: 'contact',
      label: social ? 'Contato social' : 'Canal de contato',
      detail: social ? 'WhatsApp ou Instagram informado em formato válido.' : 'WhatsApp, telefone ou e-mail informado em formato válido.',
      complete: hasContact,
      tab: 'content',
      action: 'Adicionar contato',
      weight: 15,
      severity: 'critical',
    },
    {
      id: 'seo',
      label: 'SEO essencial',
      detail: `Título entre ${SEO_TITLE_MIN_LENGTH} e ${SEO_TITLE_MAX_LENGTH} caracteres e descrição entre ${SEO_DESCRIPTION_MIN_LENGTH} e ${SEO_DESCRIPTION_MAX_LENGTH}.`,
      complete: seoComplete,
      tab: 'seo',
      action: 'Ajustar SEO',
      weight: 10,
      severity: 'critical',
    },
    {
      id: 'contrast',
      label: 'Contraste da identidade',
      detail: 'A cor principal mantém leitura nos fundos claro e suave com contraste mínimo de 4,5:1.',
      complete: contrastComplete,
      tab: 'appearance',
      action: 'Ajustar cores',
      weight: 6,
      severity: 'critical',
    },
    {
      id: 'conversion',
      label: 'Caminho de conversão',
      detail: 'Há conteúdo apresentado e um contato visível na página ou flutuante.',
      complete: conversionComplete,
      tab: 'sections',
      action: 'Revisar seções',
      weight: 6,
      severity: 'critical',
    },
  ];

  const completed = checks.filter((check) => check.complete).length;
  const totalWeight = checks.reduce((total, check) => total + check.weight, 0);
  const completedWeight = checks.reduce((total, check) => total + (check.complete ? check.weight : 0), 0);
  const score = Math.round((completedWeight / totalWeight) * 100);
  const criticalIssues = checks.filter((check) => !check.complete && check.severity === 'critical').length;
  const recommendedIssues = checks.filter((check) => !check.complete && check.severity === 'recommended').length;
  const status = score === 100 && criticalIssues === 0 && recommendedIssues === 0
    ? 'ready'
    : !conversionComplete || score < 75 || criticalIssues > 1
      ? 'incomplete'
      : 'attention';
  const summary = status === 'ready'
    ? 'Tudo essencial está preenchido e os detalhes recomendados foram concluídos.'
    : status === 'attention'
      ? criticalIssues === 1
        ? 'Falta um ponto essencial para concluir a base.'
        : recommendedIssues > 0
          ? 'A base está pronta; refine os detalhes recomendados.'
          : 'Falta pouco para concluir a base.'
      : 'Alguns pontos essenciais precisam de atenção antes da entrega.';

  return {
    score,
    completed,
    total: checks.length,
    criticalIssues,
    recommendedIssues,
    status,
    summary,
    checks,
  };
}
