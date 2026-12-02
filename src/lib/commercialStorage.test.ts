import { beforeEach, describe, expect, it } from 'vitest';
import {
  addDays,
  contractTemplates,
  createCommercialContract,
  createDemoCommercialData,
  formatCommercialDate,
  fromDateKey,
  getNextContractNumber,
  getUpcomingMeetings,
  isBookingSlotInFuture,
  isContractExpired,
  matchesContractSearch,
  renderContractTemplate,
  toDateKey,
  type CommercialMeeting,
} from '../data/commercial';
import { COMMERCIAL_STORAGE_KEY, loadCommercialData, resetCommercialData, saveCommercialData } from './commercialStorage';

describe('commercial data', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates a complete fictional demonstration workspace', () => {
    const data = createDemoCommercialData(new Date(2026, 10, 29, 12));
    expect(data.clients).toHaveLength(4);
    expect(data.meetings).toHaveLength(4);
    expect(data.contracts).toHaveLength(4);
    expect(data.clients.every((client) => client.email.endsWith('@exemplo.com'))).toBe(true);
    expect(data.meetings.map((meeting) => meeting.modality)).toEqual(['online', 'online', 'presential', 'online']);
    expect(data.contracts.map((contract) => contract.status)).toEqual(['sent', 'accepted', 'draft', 'accepted']);
  });

  it('renders template variables and a visible fallback', () => {
    expect(renderContractTemplate('Olá {{cliente}}, serviço {{servico}}.', { cliente: 'Marina' })).toBe('Olá Marina, serviço —.');
  });

  it('creates a numbered contract from a legal template', () => {
    const contract = createCommercialContract(contractTemplates[0], {
      clientName: 'Marina Costa',
      company: 'Ateliê Essenza',
      title: 'Desenvolvimento de site',
      value: 4800,
      validUntil: '2026-12-10',
    }, [], new Date(2026, 10, 29, 12));
    expect(contract.number).toBe('VST-2026-001');
    expect(contract.status).toBe('draft');
    expect(contract.content).toContain('Marina Costa');
    expect(contract.content).toContain('Ateliê Essenza');
    expect(contract.content).toContain('Desenvolvimento de site');
    expect(contract.content).toContain('4.800,00');
    expect(contract.content).not.toContain('{{');
  });

  it('uses local calendar keys without UTC day shifts', () => {
    const date = new Date(2026, 0, 5, 23, 30);
    expect(toDateKey(date)).toBe('2026-01-05');
    expect(toDateKey(fromDateKey('2026-01-05'))).toBe('2026-01-05');
    expect(toDateKey(addDays(date, 1))).toBe('2026-01-06');
    expect(formatCommercialDate('2026-01-05', { day: '2-digit', month: '2-digit', year: 'numeric' })).toBe('05/01/2026');
  });
  it('keeps a contract valid through the end of its local validity date', () => {
    expect(isContractExpired('2026-11-29', new Date(2026, 10, 29, 0, 0))).toBe(false);
    expect(isContractExpired('2026-11-29', new Date(2026, 10, 29, 23, 59, 59, 999))).toBe(false);
    expect(isContractExpired('2026-11-29', new Date(2026, 10, 30, 0, 0))).toBe(true);
    expect(isContractExpired('2026-02-30', new Date(2026, 1, 1))).toBe(true);
  });

  it('never reuses a current-year contract suffix after the highest number is deleted', () => {
    const now = new Date(2026, 10, 30, 12);
    const data = createDemoCommercialData(now);
    data.contracts.splice(3, 1);
    expect(data.contracts).toHaveLength(3);
    expect(getNextContractNumber(data.contracts, now, data.contractSequences['2026'])).toBe('VST-2026-005');
    expect(getNextContractNumber([...data.contracts, { number: 'VST-2025-099' }, { number: 'VST-2026-invalid' }], now, data.contractSequences['2026'])).toBe('VST-2026-005');
  });

  it('requires the local slot start to be in the future', () => {
    const now = new Date(2026, 10, 30, 11, 15);
    expect(isBookingSlotInFuture('2026-11-30', '10:00', 30, now)).toBe(false);
    expect(isBookingSlotInFuture('2026-11-30', '11:00', 30, now)).toBe(false);
    expect(isBookingSlotInFuture('2026-11-30', '11:00', 30, new Date(2026, 10, 30, 11, 30))).toBe(false);
    expect(isBookingSlotInFuture('2026-11-30', '14:00', 45, now)).toBe(true);
    expect(isBookingSlotInFuture('2026-11-30', '25:00', 30, now)).toBe(false);
    expect(isBookingSlotInFuture('2026-11-30', '14:00', 0, now)).toBe(false);
  });

  it('counts only pending or confirmed meetings with future local starts', () => {
    const base = createDemoCommercialData(new Date(2026, 10, 30, 12)).meetings[0];
    const meetings: CommercialMeeting[] = [
      { ...base, id: 'past-today', date: '2026-11-30', time: '11:59', status: 'confirmed' },
      { ...base, id: 'starts-now', date: '2026-11-30', time: '12:00', status: 'pending' },
      { ...base, id: 'future-today', date: '2026-11-30', time: '12:01', status: 'confirmed' },
      { ...base, id: 'completed', date: '2026-11-30', time: '13:00', status: 'completed' },
      { ...base, id: 'cancelled', date: '2026-12-01', time: '09:00', status: 'cancelled' },
      { ...base, id: 'future-tomorrow', date: '2026-12-01', time: '09:00', status: 'pending' },
    ];
    expect(getUpcomingMeetings(meetings, new Date(2026, 10, 30, 12)).map((meeting) => meeting.id)).toEqual(['future-today', 'future-tomorrow']);
  });

  it('matches contract searches by number, title or client', () => {
    const contract = createDemoCommercialData(new Date(2026, 10, 30, 12)).contracts[0];
    expect(matchesContractSearch(contract, contract.number.toLocaleLowerCase('pt-BR'))).toBe(true);
    expect(matchesContractSearch(contract, 'desenvolvimento')).toBe(true);
    expect(matchesContractSearch(contract, 'marina costa')).toBe(true);
    expect(matchesContractSearch(contract, 'contrato inexistente')).toBe(false);
  });
});

describe('commercial local storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and reloads clients, meetings and contracts', () => {
    const data = createDemoCommercialData(new Date(2026, 10, 29, 12));
    expect(saveCommercialData(data)).toBe(true);
    expect(loadCommercialData()).toEqual(data);
  });

  it('accepts sent contracts with only one optional field', () => {
    const data = createDemoCommercialData(new Date(2026, 10, 29, 12));
    data.contracts[2].status = 'sent';
    data.contracts[2].sentAt = '2026-11-29T12:00:00.000Z';
    saveCommercialData(data);
    expect(loadCommercialData().contracts[2].sentAt).toBe('2026-11-29T12:00:00.000Z');
  });

  it('rejects an invalid meeting modality instead of loading partial data', () => {
    const data = createDemoCommercialData(new Date(2026, 10, 29, 12));
    const invalid = { ...data, meetings: [{ ...data.meetings[0], modality: 'presencial' }] };
    window.localStorage.setItem(COMMERCIAL_STORAGE_KEY, JSON.stringify(invalid));
    expect(loadCommercialData().clients.map((client) => client.id)).toEqual(createDemoCommercialData().clients.map((client) => client.id));
  });

  it('falls back to the demonstration when storage is malformed', () => {
    window.localStorage.setItem(COMMERCIAL_STORAGE_KEY, '{');
    expect(loadCommercialData().clients.map((client) => client.id)).toEqual(createDemoCommercialData().clients.map((client) => client.id));
  });

  it('restores the demonstration and overwrites prior local changes', () => {
    const data = createDemoCommercialData();
    data.clients[0].name = 'Nome alterado';
    saveCommercialData(data);
    const restored = resetCommercialData();
    expect(restored.clients[0].name).toBe('Marina Costa');
    expect(loadCommercialData()).toEqual(restored);
  });
});
