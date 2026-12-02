import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Clock3, Compass, Handshake, Lightbulb, LockKeyhole, Mail, Video } from 'lucide-react';
import { addDays, formatCommercialDate, fromDateKey, isBookingSlotInFuture, meetingServices, toDateKey, type CommercialMeeting } from '../data/commercial';
import { loadCommercialData, saveCommercialData } from '../lib/commercialStorage';
import { Seo } from '../components/Seo';

const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
const serviceIcons = { diagnostico: Compass, comercial: Handshake, consultoria: Lightbulb };

function toMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function overlaps(existing: CommercialMeeting, date: string, time: string, duration: number) {
  if (existing.date !== date || existing.status === 'cancelled') return false;
  const start = toMinutes(time);
  const end = start + duration;
  const existingStart = toMinutes(existing.time);
  const existingEnd = existingStart + existing.duration;
  return start < existingEnd && existingStart < end;
}

export function BookingPage() {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [meetings, setMeetings] = useState<CommercialMeeting[]>(() => loadCommercialData().meetings);
  const service = meetingServices.find((item) => item.id === serviceId);
  const now = new Date();

  const dates = useMemo(() => {
    const result: string[] = [];
    let cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    while (result.length < 6) {
      if (cursor.getDay() !== 0 && cursor.getDay() !== 6) result.push(toDateKey(cursor));
      cursor = addDays(cursor, 1);
    }
    return result;
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!service || !date || !time) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const phone = String(form.get('phone') ?? '').trim();
    const company = String(form.get('company') ?? '').trim();
    const notes = String(form.get('notes') ?? '').trim();

    if (!isBookingSlotInFuture(date, time, service.duration)) {
      setError('Este horário não está mais no futuro. Escolha outro horário para continuar.');
      setTime('');
      setStep(1);
      return;
    }

    const data = loadCommercialData();
    if (data.meetings.some((meeting) => overlaps(meeting, date, time, service.duration))) {
      setError('Este horário acabou de ser ocupado. Escolha outro horário para continuar.');
      setStep(1);
      return;
    }

    const id = globalThis.crypto?.randomUUID?.() ?? `meeting-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const client = data.clients.find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (!client) {
      data.clients.push({
        id,
        name,
        company,
        email,
        phone,
        status: 'lead',
        notes: notes || 'Lead criado pelo agendamento público.',
        createdAt: new Date().toISOString(),
      });
    }

    const meeting: CommercialMeeting = {
      id,
      clientId: client?.id ?? id,
      title: service.name,
      clientName: name,
      email,
      phone,
      date,
      time,
      duration: service.duration,
      modality: 'online',
      status: 'pending',
      notes,
      createdAt: new Date().toISOString(),
    };
    data.meetings.push(meeting);

    if (!saveCommercialData(data)) {
      setError('Não foi possível concluir o agendamento neste navegador. Tente novamente.');
      return;
    }

    setMeetings((current) => [...current, meeting]);
    setError('');
    setConfirmed(true);
  };

  return (
    <div className="booking-shell">
      <Seo path="/agendar" title="Agendar uma conversa" description="Escolha um serviço, encontre um horário e solicite uma conversa com a Vistanology." noIndex />
      <header className="booking-header">
        <div className="booking-header__brand">
          <span aria-hidden="true">V</span>
          <div><strong>VISTANOLOGY</strong><small>AGENDA & CONTRATOS</small></div>
        </div>
        <span>Agendamento demonstrativo · dados locais</span>
      </header>

      <div className="booking-main">
        <div className="booking-layout">
          <section className="booking-intro">
            <p className="eyebrow">Vamos conversar</p>
            <h1>Um bom projeto começa com uma boa conversa.</h1>
            <p>Escolha o melhor horário para entendermos seu momento, alinharmos expectativas e desenharmos os próximos passos.</p>
            <div className="booking-intro__details">
              <span><Video size={16} aria-hidden="true" /> Encontro online pela Vistanology</span>
              <span><Clock3 size={16} aria-hidden="true" /> Horário local do seu navegador</span>
              <span><CalendarDays size={16} aria-hidden="true" /> Confirmação registrada na agenda</span>
              <span><LockKeyhole size={16} aria-hidden="true" /> Demonstração sem envio de mensagens</span>
            </div>
          </section>

          <section className="booking-card" aria-label="Solicitação de agendamento">
            {confirmed ? (
              <div className="booking-confirmation" role="status">
                <span><CheckCircle2 size={34} aria-hidden="true" /></span>
                <h2>Solicitação recebida.</h2>
                <p>Seu pedido foi registrado na agenda local. Em uma versão conectada, a confirmação e os detalhes seriam enviados por e-mail ou WhatsApp.</p>
                <div className="booking-summary">
                  <div><dt>Encontro</dt><dd>{service?.name}</dd></div>
                  <div><dt>Data</dt><dd>{formatCommercialDate(date, { weekday: 'long', day: '2-digit', month: 'long' })}</dd></div>
                  <div><dt>Horário</dt><dd>{time} · {service?.duration} min</dd></div>
                </div>
                <a className="button button--small" href={`${import.meta.env.BASE_URL}agendar`}>Fazer outro agendamento</a>
              </div>
            ) : (
              <>
                <div className="booking-steps" aria-label="Etapas do agendamento">
                  {['Serviço', 'Horário', 'Seus dados'].map((label, index) => (
                    <span key={label} className={`booking-step${index === step ? ' is-active' : ''}${index < step ? ' is-done' : ''}`}>
                      <span>{index < step ? <Check size={12} aria-hidden="true" /> : index + 1}</span>{label}
                    </span>
                  ))}
                </div>

                {step === 0 && (
                  <section aria-labelledby="booking-service-title">
                    <h2 id="booking-service-title">Como podemos ajudar?</h2>
                    <p>Selecione o encontro que mais combina com o que você precisa.</p>
                    <div className="booking-services">
                      {meetingServices.map((item) => {
                        const Icon = serviceIcons[item.id];
                        return (
                          <button key={item.id} type="button" className={`booking-service${serviceId === item.id ? ' is-selected' : ''}`} onClick={() => setServiceId(item.id)} aria-pressed={serviceId === item.id}>
                            <span><Icon size={17} aria-hidden="true" /></span>
                            <div><strong>{item.name}</strong><small>{item.description}</small></div>
                            <span className="booking-service__duration">{item.duration} min</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="booking-card__actions">
                      <span />
                      <button className="button button--small" type="button" disabled={!serviceId} onClick={() => setStep(1)}>Escolher horário <ArrowRight size={15} aria-hidden="true" /></button>
                    </div>
                  </section>
                )}

                {step === 1 && (
                  <section aria-labelledby="booking-time-title">
                    <h2 id="booking-time-title">Qual o melhor momento?</h2>
                    <p>Horários indisponíveis consideram os compromissos já registrados nesta demonstração.</p>
                    <div className="booking-dates" aria-label="Escolha a data">
                      {dates.map((item) => {
                        const parsed = fromDateKey(item);
                        parsed.setHours(12, 0, 0, 0);
                        return (
                          <button key={item} type="button" className={`booking-date${date === item ? ' is-selected' : ''}`} aria-pressed={date === item} onClick={() => { setDate(item); setTime(''); }}>
                            <small>{new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(parsed).replace('.', '')}</small>
                            <strong>{parsed.getDate()}</strong>
                            <span>{new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(parsed).replace('.', '')}</span>
                          </button>
                        );
                      })}
                    </div>
                    {date && (
                      <div className="booking-times__section">
                        <p className="booking-times__label">Horários disponíveis</p>
                        <div className="booking-times">
                          {times.map((item) => {
                            const occupied = meetings.some((meeting) => overlaps(meeting, date, item, service?.duration ?? 30));
                            const past = !isBookingSlotInFuture(date, item, service?.duration ?? 30, now);
                            return <button key={item} type="button" className={`booking-time${time === item ? ' is-selected' : ''}`} disabled={occupied || past} aria-pressed={time === item} onClick={() => setTime(item)}>{item}</button>;
                          })}
                        </div>
                      </div>
                    )}
                    {error && <p className="booking-error" role="alert">{error}</p>}
                    <div className="booking-card__actions">
                      <button className="button button--ghost button--small" type="button" onClick={() => setStep(0)}><ArrowLeft size={15} aria-hidden="true" /> Voltar</button>
                      <button className="button button--small" type="button" disabled={!time} onClick={() => setStep(2)}>Continuar <ArrowRight size={15} aria-hidden="true" /></button>
                    </div>
                  </section>
                )}

                {step === 2 && service && (
                  <form onSubmit={submit}>
                    <h2>Para quem é o encontro?</h2>
                    <p>Usaremos estes dados apenas para identificar seu agendamento na demonstração.</p>
                    <div className="booking-summary">
                      <div><dt>Serviço</dt><dd>{service.name} · {service.duration} min</dd></div>
                      <div><dt>Quando</dt><dd>{formatCommercialDate(date, { day: '2-digit', month: 'short' })} às {time}</dd></div>
                    </div>
                    <div className="booking-fields">
                      <label>Nome completo<input name="name" autoComplete="name" required maxLength={100} placeholder="Como podemos chamar você?" /></label>
                      <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={160} placeholder="voce@exemplo.com" /></label>
                      <label>WhatsApp <span className="booking-field__optional">(opcional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="(11) 99999-9999" /></label>
                      <label>Empresa <span className="booking-field__optional">(opcional)</span><input name="company" autoComplete="organization" maxLength={120} placeholder="Nome da sua empresa" /></label>
                      <label>O que você gostaria de conversar? <span className="booking-field__optional">(opcional)</span><textarea name="notes" rows={3} maxLength={1000} placeholder="Conte brevemente seu objetivo." /></label>
                    </div>
                    {error && <p className="booking-error" role="alert">{error}</p>}
                    <div className="booking-card__actions">
                      <button className="button button--ghost button--small" type="button" onClick={() => setStep(1)}><ArrowLeft size={15} aria-hidden="true" /> Voltar</button>
                      <button className="button button--small" type="submit"><Mail size={15} aria-hidden="true" /> Solicitar horário</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
