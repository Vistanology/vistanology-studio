import { specialtyNames } from '../data/specialties';
import { isValidEmail } from './contact';

export type BriefingFields = {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  format: string;
  message: string;
  consent: boolean;
};

export type BriefingErrors = Partial<Record<keyof BriefingFields, string>>;

export const emptyBriefing: BriefingFields = {
  name: '',
  email: '',
  phone: '',
  specialty: '',
  format: 'Presença profissional',
  message: '',
  consent: false,
};

export function validateBriefing(fields: BriefingFields): BriefingErrors {
  const errors: BriefingErrors = {};
  if (fields.name.trim().length < 2) errors.name = 'Informe seu nome.';
  if (!isValidEmail(fields.email)) errors.email = 'Informe um e-mail válido.';
  if (fields.phone && fields.phone.replace(/\D/g, '').length < 10) errors.phone = 'Informe um telefone com DDD.';
  if (!specialtyNames.includes(fields.specialty)) errors.specialty = 'Selecione uma especialidade.';
  if (!fields.format) errors.format = 'Selecione um formato de projeto.';
  if (fields.message.trim().length < 20) errors.message = 'Conte um pouco mais sobre o projeto (mínimo de 20 caracteres).';
  if (!fields.consent) errors.consent = 'Confirme que não enviará dados de pacientes.';
  return errors;
}

export function formatBriefing(fields: BriefingFields): string {
  return [
    'NOVO PROJETO — VISTANOLOGY MEDICAL STUDIO',
    '',
    `Nome: ${fields.name.trim()}`,
    `E-mail: ${fields.email.trim()}`,
    `Telefone: ${fields.phone.trim() || 'Não informado'}`,
    `Especialidade: ${fields.specialty}`,
    `Formato: ${fields.format}`,
    '',
    'Sobre o projeto:',
    fields.message.trim(),
    '',
    'Observação: briefing comercial sem dados de pacientes.',
  ].join('\n');
}

export function briefingMailto(fields: BriefingFields): string {
  const subject = encodeURIComponent(`Projeto Medical Studio — ${fields.specialty}`);
  const body = encodeURIComponent(formatBriefing(fields));
  return `mailto:?subject=${subject}&body=${body}`;
}
