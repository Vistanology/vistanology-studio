import {
  createDemoCommercialData,
  type CommercialClient,
  type CommercialContract,
  type CommercialData,
  type CommercialMeeting,
  type ClientStatus,
  type ContractStatus,
  type MeetingModality,
  type MeetingStatus,
} from '../data/commercial';

export const COMMERCIAL_STORAGE_KEY = 'vistanology-commercial-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function strings(value: unknown, keys: string[]) {
  if (!isRecord(value)) return undefined;
  const result: Record<string, string> = {};
  for (const key of keys) {
    if (typeof value[key] !== 'string') return undefined;
    result[key] = value[key];
  }
  return result;
}

function parseClient(value: unknown): CommercialClient | undefined {
  const fields = strings(value, ['id', 'name', 'company', 'email', 'phone', 'status', 'notes', 'createdAt']);
  if (!fields || !['lead', 'active', 'inactive'].includes(fields.status)) return undefined;
  return { ...fields, status: fields.status as ClientStatus } as CommercialClient;
}

function parseMeeting(value: unknown): CommercialMeeting | undefined {
  const fields = strings(value, ['id', 'title', 'clientName', 'email', 'phone', 'date', 'time', 'modality', 'status', 'notes', 'createdAt']);
  if (!fields || !['online', 'presential'].includes(fields.modality)) return undefined;
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(fields.status)) return undefined;
  if (!isRecord(value) || typeof value.duration !== 'number' || !Number.isFinite(value.duration)) return undefined;
  if (value.clientId !== null && typeof value.clientId !== 'string') return undefined;
  return {
    id: fields.id,
    title: fields.title,
    clientId: value.clientId as string | null,
    clientName: fields.clientName,
    email: fields.email,
    phone: fields.phone,
    date: fields.date,
    time: fields.time,
    duration: value.duration,
    modality: fields.modality as MeetingModality,
    status: fields.status as MeetingStatus,
    notes: fields.notes,
    createdAt: fields.createdAt,
  };
}

function parseContract(value: unknown): CommercialContract | undefined {
  const fields = strings(value, ['id', 'number', 'clientName', 'clientEmail', 'title', 'templateId', 'validUntil', 'content', 'createdAt', 'updatedAt', 'status']);
  if (!fields || !['draft', 'sent', 'accepted', 'declined'].includes(fields.status)) return undefined;
  if (!isRecord(value) || typeof value.value !== 'number' || !Number.isFinite(value.value)) return undefined;
  if (value.clientId !== null && typeof value.clientId !== 'string') return undefined;
  for (const key of ['sentAt', 'acceptedAt', 'acceptedBy', 'acceptanceEmail']) {
    if (value[key] !== undefined && typeof value[key] !== 'string') return undefined;
  }
  return {
    id: fields.id,
    number: fields.number,
    clientId: value.clientId as string | null,
    clientName: fields.clientName,
    clientEmail: fields.clientEmail,
    title: fields.title,
    templateId: fields.templateId,
    value: value.value,
    status: fields.status as ContractStatus,
    validUntil: fields.validUntil,
    content: fields.content,
    createdAt: fields.createdAt,
    updatedAt: fields.updatedAt,
    ...(value.sentAt ? { sentAt: value.sentAt as string } : {}),
    ...(value.acceptedAt ? { acceptedAt: value.acceptedAt as string } : {}),
    ...(value.acceptedBy ? { acceptedBy: value.acceptedBy as string } : {}),
    ...(value.acceptanceEmail ? { acceptanceEmail: value.acceptanceEmail as string } : {}),
  };
}

function parseCommercialData(value: unknown): CommercialData | undefined {
  if (!isRecord(value) || !Array.isArray(value.clients) || !Array.isArray(value.meetings) || !Array.isArray(value.contracts)) return undefined;
  const clients = value.clients.map(parseClient);
  const meetings = value.meetings.map(parseMeeting);
  const contracts = value.contracts.map(parseContract);
  if (clients.some((item) => !item) || meetings.some((item) => !item) || contracts.some((item) => !item)) return undefined;
  const contractSequences: Record<string, number> = {};
  if (isRecord(value.contractSequences)) {
    for (const [year, sequence] of Object.entries(value.contractSequences)) {
      if (/^\d{4}$/.test(year) && typeof sequence === 'number' && Number.isInteger(sequence) && sequence >= 0) contractSequences[year] = sequence;
    }
  }
  for (const contract of contracts as CommercialContract[]) {
    const match = /^VST-(\d{4})-(\d+)$/.exec(contract.number);
    if (!match) continue;
    const sequence = Number(match[2]);
    contractSequences[match[1]] = Math.max(contractSequences[match[1]] ?? 0, sequence);
  }
  return {
    clients: clients as CommercialClient[],
    meetings: meetings as CommercialMeeting[],
    contracts: contracts as CommercialContract[],
    contractSequences,
  };
}

export function loadCommercialData(): CommercialData {
  if (typeof window === 'undefined') return createDemoCommercialData();
  try {
    const stored = window.localStorage.getItem(COMMERCIAL_STORAGE_KEY);
    if (!stored) return createDemoCommercialData();
    return parseCommercialData(JSON.parse(stored) as unknown) ?? createDemoCommercialData();
  } catch {
    return createDemoCommercialData();
  }
}

export function saveCommercialData(data: CommercialData) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(COMMERCIAL_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetCommercialData() {
  const data = createDemoCommercialData();
  saveCommercialData(data);
  return data;
}
