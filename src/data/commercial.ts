export type ClientStatus = 'lead' | 'active' | 'inactive';
export type MeetingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type ContractStatus = 'draft' | 'sent' | 'accepted' | 'declined';
export type MeetingModality = 'online' | 'presential';

export type CommercialClient = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: ClientStatus;
  notes: string;
  createdAt: string;
};

export type CommercialMeeting = {
  id: string;
  clientId: string | null;
  title: string;
  clientName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  duration: number;
  modality: MeetingModality;
  status: MeetingStatus;
  notes: string;
  createdAt: string;
};

export type CommercialContract = {
  id: string;
  number: string;
  clientId: string | null;
  clientName: string;
  clientEmail: string;
  title: string;
  templateId: string;
  value: number;
  status: ContractStatus;
  validUntil: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  acceptedAt?: string;
  acceptedBy?: string;
  acceptanceEmail?: string;
};

export type CommercialData = {
  clients: CommercialClient[];
  meetings: CommercialMeeting[];
  contracts: CommercialContract[];
  contractSequences: Record<string, number>;
};

export type ContractTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  content: string;
  includes: string[];
};

export const meetingServices = [
  { id: 'diagnostico', name: 'Diagnóstico inicial', duration: 30, description: 'Uma conversa para entender o momento e mapear próximos passos.' },
  { id: 'comercial', name: 'Reunião comercial', duration: 45, description: 'Apresentação de escopo, investimento e condições de trabalho.' },
  { id: 'consultoria', name: 'Sessão de consultoria', duration: 60, description: 'Encontro aprofundado para analisar desafios e oportunidades.' },
] as const;

export const contractTemplates: ContractTemplate[] = [
  {
    id: 'servicos',
    name: 'Prestação de serviços',
    category: 'Operação',
    description: 'Estrutura para projetos com escopo, entregas, marcos e investimento definidos.',
    includes: ['Escopo e entregas', 'Marcos do projeto', 'Condições de pagamento', 'Confidencialidade'],
    content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS

1. PARTES
O presente contrato é celebrado entre Vistanology, doravante CONTRATADA, e {{cliente}}, {{empresa}}, doravante CONTRATANTE.

2. OBJETO
A CONTRATADA prestará os serviços de {{servico}}, conforme escopo, entregas e cronograma acordados entre as partes.

3. INVESTIMENTO
O valor total acordado é de {{valor}}, com pagamento e vencimentos definidos em proposta comercial aprovada.

4. PRAZO
O projeto terá início após a confirmação do aceite e o pagamento da primeira parcela, quando aplicável. O cronograma poderá ser ajustado mediante acordo escrito.

5. RESPONSABILIDADES
A CONTRATANTE fornecerá materiais, acessos e informações necessários dentro dos prazos combinados. A CONTRATADA executará os serviços com diligência e informará eventuais impedimentos.

6. CONFIDENCIALIDADE
As partes manterão sigilo sobre informações não públicas acessadas durante a execução do projeto.

7. ACEITE
O aceite digital registrado neste documento confirma a concordância com os termos apresentados.`,
  },
  {
    id: 'consultoria',
    name: 'Consultoria estratégica',
    category: 'Estratégia',
    description: 'Modelo enxuto para ciclos de consultoria, diagnóstico e acompanhamento.',
    includes: ['Objetivo da consultoria', 'Encontros previstos', 'Entregáveis', 'Sigilo profissional'],
    content: `CONTRATO DE CONSULTORIA ESTRATÉGICA

1. PARTES
Este contrato estabelece a relação entre Vistanology, CONTRATADA, e {{cliente}}, {{empresa}}, CONTRATANTE.

2. OBJETO
A consultoria terá como foco {{servico}}, com encontros de diagnóstico, análises e recomendações práticas.

3. ENTREGÁVEIS
Ao final do ciclo, a CONTRATADA entregará um relatório com prioridades, recomendações e um plano de ação sugerido.

4. INVESTIMENTO E CONDIÇÕES
O investimento total é de {{valor}}. Datas, formas de pagamento e eventuais despesas serão confirmadas por escrito antes do início.

5. LIMITES DO SERVIÇO
A consultoria oferece recomendações estratégicas e não substitui assessoria jurídica, contábil, tributária ou regulatória específica.

6. CONFIDENCIALIDADE
As informações compartilhadas durante a consultoria serão tratadas como confidenciais pelas partes.

7. ACEITE
O aceite digital registrado neste documento confirma a concordância com os termos apresentados.`,
  },
  {
    id: 'parceria',
    name: 'Parceria comercial',
    category: 'Relacionamento',
    description: 'Base para alianças, indicações e colaborações entre empresas.',
    includes: ['Papéis das partes', 'Modelo de colaboração', 'Uso da marca', 'Encerramento'],
    content: `CONTRATO DE PARCERIA COMERCIAL

1. PARTES
O presente instrumento formaliza a parceria entre Vistanology e {{cliente}}, {{empresa}}.

2. OBJETO
As partes colaborarão em {{servico}}, respeitando suas responsabilidades e autonomia operacional.

3. PARTICIPAÇÃO
Cada parte será responsável pelas atividades acordadas, pelo atendimento aos seus clientes e pela qualidade das respectivas entregas.

4. CONDIÇÕES COMERCIAIS
O investimento ou modelo de remuneração associado à parceria é de {{valor}}, conforme condições comerciais complementares.

5. USO DE MARCA
Nenhuma parte poderá usar o nome ou a identidade visual da outra em divulgação pública sem autorização prévia.

6. VIGÊNCIA E ENCERRAMENTO
A parceria poderá ser encerrada mediante comunicação formal, respeitados os compromissos já assumidos.

7. ACEITE
O aceite digital registrado neste documento confirma a concordância com os termos apresentados.`,
  },
];

export const clientStatusLabels: Record<ClientStatus, string> = {
  lead: 'Lead',
  active: 'Ativo',
  inactive: 'Inativo',
};

export const meetingStatusLabels: Record<MeetingStatus, string> = {
  pending: 'Aguardando',
  confirmed: 'Confirmada',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

export const contractStatusLabels: Record<ContractStatus, string> = {
  draft: 'Rascunho',
  sent: 'Enviado',
  accepted: 'Aceito',
  declined: 'Recusado',
};

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function localDateTime(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const result = fromDateKey(date);
  if (Number.isNaN(result.getTime()) || toDateKey(result) !== date) return null;
  result.setHours(Number(time.slice(0, 2)), Number(time.slice(3, 5)), 0, 0);
  return result;
}

export function isContractExpired(validUntil: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) return true;
  const validDate = fromDateKey(validUntil);
  if (Number.isNaN(validDate.getTime()) || toDateKey(validDate) !== validUntil) return true;
  const expiresAt = addDays(validDate, 1);
  return now.getTime() >= expiresAt.getTime();
}

export function getNextContractNumber(contracts: readonly Pick<CommercialContract, 'number'>[], now = new Date(), sequence = 0) {
  const prefix = `VST-${now.getFullYear()}-`;
  const storedSequence = Number.isFinite(sequence) && sequence > 0 ? Math.floor(sequence) : 0;
  const highest = contracts.reduce((max, contract) => {
    if (!contract.number.startsWith(prefix)) return max;
    const suffix = contract.number.slice(prefix.length);
    return /^\d+$/.test(suffix) ? Math.max(max, Number(suffix)) : max;
  }, storedSequence);
  return `${prefix}${String(highest + 1).padStart(3, '0')}`;
}

export function isBookingSlotInFuture(date: string, time: string, duration: number, now = new Date()) {
  const start = localDateTime(date, time);
  return Boolean(start && Number.isFinite(duration) && duration > 0 && start.getTime() > now.getTime());
}

export function getUpcomingMeetings(meetings: readonly CommercialMeeting[], now = new Date()) {
  return meetings
    .filter((meeting) => {
      if (meeting.status !== 'pending' && meeting.status !== 'confirmed') return false;
      const start = localDateTime(meeting.date, meeting.time);
      return Boolean(start && start.getTime() > now.getTime());
    })
    .sort((a, b) => (localDateTime(a.date, a.time)?.getTime() ?? 0) - (localDateTime(b.date, b.time)?.getTime() ?? 0));
}

export function matchesContractSearch(contract: CommercialContract, query: string) {
  const normalized = query.trim().toLocaleLowerCase('pt-BR');
  return [contract.number, contract.title, contract.clientName].some((value) => value.toLocaleLowerCase('pt-BR').includes(normalized));
}

export function formatCommercialDate(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('pt-BR', options ?? { day: '2-digit', month: 'short', year: 'numeric' }).format(fromDateKey(value));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function renderContractTemplate(content: string, values: Record<string, string>) {
  return content.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] || '—');
}

export function createCommercialContract(
  template: ContractTemplate,
  values: { clientName: string; company: string; title: string; value: number; validUntil: string },
  existingContracts: readonly Pick<CommercialContract, 'number'>[],
  now = new Date(),
  sequence = 0,
): CommercialContract {
  const timestamp = now.toISOString();
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `contract-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    number: getNextContractNumber(existingContracts, now, sequence),
    clientId: null,
    clientName: values.clientName,
    clientEmail: '',
    title: values.title,
    templateId: template.id,
    value: values.value,
    status: 'draft',
    validUntil: values.validUntil,
    content: renderContractTemplate(template.content, {
      cliente: values.clientName,
      empresa: values.company || 'sua empresa',
      servico: values.title,
      valor: formatCurrency(values.value),
    }),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createDemoCommercialData(now = new Date()): CommercialData {
  const timestamp = now.toISOString();
  const clients: CommercialClient[] = [
    { id: 'demo-client-marina', name: 'Marina Costa', company: 'Ateliê Essenza', email: 'marina@exemplo.com', phone: '', status: 'active', notes: 'Projeto de identidade e presença digital.', createdAt: timestamp },
    { id: 'demo-client-ricardo', name: 'Ricardo Alves', company: 'Norte Consultoria', email: 'ricardo@exemplo.com', phone: '', status: 'active', notes: 'Interessado em um ciclo de consultoria.', createdAt: timestamp },
    { id: 'demo-client-camila', name: 'Camila Rocha', company: 'Vértice Studio', email: 'camila@exemplo.com', phone: '', status: 'lead', notes: 'Primeiro contato realizado pelo site.', createdAt: timestamp },
    { id: 'demo-client-bruno', name: 'Bruno Martins', company: 'Orbe Arquitetura', email: 'bruno@exemplo.com', phone: '', status: 'active', notes: 'Parceria em andamento.', createdAt: timestamp },
  ];

  const meetings: CommercialMeeting[] = [
    { id: 'demo-meeting-1', clientId: clients[0].id, title: 'Apresentação de proposta', clientName: clients[0].name, email: clients[0].email, phone: '', date: toDateKey(now), time: '14:00', duration: 45, modality: 'online', status: 'confirmed', notes: 'Alinhar escopo e próximos passos.', createdAt: timestamp },
    { id: 'demo-meeting-2', clientId: clients[1].id, title: 'Diagnóstico inicial', clientName: clients[1].name, email: clients[1].email, phone: '', date: toDateKey(addDays(now, 1)), time: '10:00', duration: 30, modality: 'online', status: 'pending', notes: '', createdAt: timestamp },
    { id: 'demo-meeting-3', clientId: clients[2].id, title: 'Reunião comercial', clientName: clients[2].name, email: clients[2].email, phone: '', date: toDateKey(addDays(now, 2)), time: '16:00', duration: 45, modality: 'presential', status: 'confirmed', notes: 'Levar apresentação institucional.', createdAt: timestamp },
    { id: 'demo-meeting-4', clientId: clients[3].id, title: 'Sessão de consultoria', clientName: clients[3].name, email: clients[3].email, phone: '', date: toDateKey(addDays(now, 3)), time: '09:30', duration: 60, modality: 'online', status: 'confirmed', notes: '', createdAt: timestamp },
  ];

  const contracts: CommercialContract[] = [];
  contracts.push({ ...createCommercialContract(contractTemplates[0], { clientName: clients[0].name, company: clients[0].company, title: 'Desenvolvimento de presença digital', value: 4800, validUntil: toDateKey(addDays(now, 10)) }, contracts, now), id: 'demo-contract-1', clientId: clients[0].id, clientEmail: clients[0].email, status: 'sent', sentAt: timestamp });
  contracts.push({ ...createCommercialContract(contractTemplates[1], { clientName: clients[1].name, company: clients[1].company, title: 'Consultoria estratégica trimestral', value: 3200, validUntil: toDateKey(addDays(now, 7)) }, contracts, now), id: 'demo-contract-2', clientId: clients[1].id, clientEmail: clients[1].email, status: 'accepted', acceptedAt: timestamp, acceptedBy: clients[1].name, acceptanceEmail: clients[1].email });
  contracts.push({ ...createCommercialContract(contractTemplates[0], { clientName: clients[2].name, company: clients[2].company, title: 'Criação de site institucional', value: 7800, validUntil: toDateKey(addDays(now, 15)) }, contracts, now), id: 'demo-contract-3', clientId: clients[2].id, clientEmail: clients[2].email });
  contracts.push({ ...createCommercialContract(contractTemplates[2], { clientName: clients[3].name, company: clients[3].company, title: 'Parceria de indicações', value: 2500, validUntil: toDateKey(addDays(now, 20)) }, contracts, now), id: 'demo-contract-4', clientId: clients[3].id, clientEmail: clients[3].email, status: 'accepted', acceptedAt: timestamp, acceptedBy: clients[3].name, acceptanceEmail: clients[3].email });

  return { clients, meetings, contracts, contractSequences: { [String(now.getFullYear())]: contracts.length } };
}
