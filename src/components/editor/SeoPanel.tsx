import { Check, ImageDown, LoaderCircle } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { SiteProject } from '../../data/studio';
import { hasValidContact, isSeoDescriptionComplete, isSeoTitleComplete, isValidSiteUrl, SEO_DESCRIPTION_MAX_LENGTH, SEO_DESCRIPTION_MIN_LENGTH, SEO_TITLE_MAX_LENGTH, SEO_TITLE_MIN_LENGTH } from '../../lib/projectQuality';
import { EditorGroup, TextField } from './EditorFields';

type SeoPanelProps = {
  project: SiteProject;
  onChange: (project: SiteProject) => void;
  onExportShareCard: () => void;
  exportingShareCard: boolean;
  shareCardError: string;
};

export function SeoPanel({ project, onChange, onExportShareCard, exportingShareCard, shareCardError }: SeoPanelProps) {
  const social = project.contactMode === 'social';
  const title = project.seo.title.trim() || `${project.profile.doctorName} — ${project.profile.specialty}`;
  const description = project.seo.description.trim() || project.content.heroDescription;
  const checks = [
    { label: `Título com ${SEO_TITLE_MIN_LENGTH} a ${SEO_TITLE_MAX_LENGTH} caracteres`, ready: isSeoTitleComplete(title), detail: `${title.length} caracteres` },
    { label: `Descrição com ${SEO_DESCRIPTION_MIN_LENGTH} a ${SEO_DESCRIPTION_MAX_LENGTH} caracteres`, ready: isSeoDescriptionComplete(description), detail: `${description.length} caracteres` },
    { label: 'Foto com descrição acessível', ready: Boolean(project.profile.photoAlt.trim()) },
    { label: social ? 'WhatsApp ou Instagram válido' : 'WhatsApp, telefone ou e-mail válido', ready: hasValidContact(project) },
    { label: 'URL pública válida', ready: isValidSiteUrl(project.seo.siteUrl), detail: project.seo.siteUrl.trim() ? undefined : 'Opcional até a publicação' },
  ];
  const previewStyle = {
    '--share-deep': project.theme.deep,
    '--share-accent': project.theme.accent,
    '--share-soft': project.theme.soft,
  } as CSSProperties;

  return (
    <>
      <EditorGroup title="SEO e compartilhamento" description="Controle como o site aparece no Google, WhatsApp e redes sociais.">
        <TextField label="Título para busca" value={project.seo.title} onChange={(value) => onChange({ ...project, seo: { ...project.seo, title: value } })} maxLength={SEO_TITLE_MAX_LENGTH} help={`Recomendado: ${SEO_TITLE_MIN_LENGTH} a ${SEO_TITLE_MAX_LENGTH} caracteres.`} />
        <TextField label="Descrição para busca" value={project.seo.description} onChange={(value) => onChange({ ...project, seo: { ...project.seo, description: value } })} multiline maxLength={SEO_DESCRIPTION_MAX_LENGTH} help={`Recomendado: ${SEO_DESCRIPTION_MIN_LENGTH} a ${SEO_DESCRIPTION_MAX_LENGTH} caracteres.`} />
        <TextField label="URL pública do site" value={project.seo.siteUrl} onChange={(value) => onChange({ ...project, seo: { ...project.seo, siteUrl: value } })} type="url" placeholder="https://www.clinica.com.br" help="Usada no endereço canônico, Open Graph e dados estruturados." />
        {!isValidSiteUrl(project.seo.siteUrl) && <p className="form-note form-note--error" role="alert">Informe uma URL completa com HTTP ou HTTPS.</p>}
        <div className="editor-share-preview" style={previewStyle} aria-label="Prévia do cartão social">
          <span>{project.profile.specialty}</span>
          <strong>{title}</strong>
          <small>{[project.profile.doctorName, project.profile.clinicName].filter(Boolean).join(' · ')}</small>
        </div>
      </EditorGroup>

      <EditorGroup title="Checklist de publicação">
        <ul className="editor-checklist">
          {checks.map((check) => (
            <li key={check.label} className={check.ready ? 'is-ready' : ''}>
              <span>{check.ready && <Check size={13} aria-hidden="true" />}</span>
              <div><strong>{check.label}</strong>{check.detail && <small>{check.detail}</small>}</div>
            </li>
          ))}
        </ul>
      </EditorGroup>

      <EditorGroup title="Cartão social" description="Baixe uma imagem 1200 × 630 para divulgar o site no Instagram, WhatsApp e na hospedagem.">
        <button className="button button--primary button--full" type="button" onClick={onExportShareCard} disabled={exportingShareCard}>
          {exportingShareCard ? <LoaderCircle className="spin" size={16} aria-hidden="true" /> : <ImageDown size={16} aria-hidden="true" />}
          {exportingShareCard ? 'Gerando cartão…' : 'Baixar cartão social'}
        </button>
        {shareCardError && <p className="form-note form-note--error" role="alert">{shareCardError}</p>}
      </EditorGroup>
    </>
  );
}
