import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  DollarSign,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  Menu,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  Video,
  MapPin,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ContractDocument } from '../components/commercial/ContractDocument';
import { Seo } from '../components/Seo';
import {
  addDays,
  clientStatusLabels,
  contractStatusLabels,
  contractTemplates,
  createCommercialContract,
  formatCommercialDate,
  formatCurrency,
  fromDateKey,
  getUpcomingMeetings,
  matchesContractSearch,
  meetingStatusLabels,
  renderContractTemplate,
  toDateKey,
  type CommercialClient,
  type CommercialContract,
  type CommercialData,
  type CommercialMeeting,
  type ContractStatus,
  type ContractTemplate,
} from '../data/commercial';
import { loadCommercialData, resetCommercialData, saveCommercialData } from '../lib/commercialStorage';
import { downloadFile } from '../lib/download';

const basePath = '/sistemas/agenda-contratos';

type View = 'overview' | 'agenda' | 'clientes' | 'contratos' | 'modelos';

type ModalState =
  | { type: 'meeting'; item?: CommercialMeeting }
  | { type: 'client'; item?: CommercialClient }
  | { type: 'contract'; item?: CommercialContract; template?: ContractTemplate }
  | { type: 'contract-details'; id: string }
  | null;

type ToastDetail = { message: string; tone: 'success' | 'error' };
type ToastState = (ToastDetail & { id: number }) | null;

const navigation: { view: View; label: string; icon: LucideIcon; path: string }[] = [
  { view: 'overview', label: 'Visão geral', icon: LayoutDashboard, path: basePath },
  { view: 'agenda', label: 'Agenda', icon: CalendarDays, path: `${basePath}/agenda` },
  { view: 'clientes', label: 'Clientes', icon: Users, path: `${basePath}/clientes` },
  { view: 'contratos', label: 'Contratos', icon: FileText, path: `${basePath}/contratos` },
  { view: 'modelos', label: 'Modelos', icon: LayoutTemplate, path: `${basePath}/modelos` },
];

function makeId(prefix: string) {
  return globalThis.crypto?.randomUUID?.() ?? `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function dispatchCommercialToast(message: string, tone: ToastDetail['tone'] = 'success') {
  window.dispatchEvent(new CustomEvent<ToastDetail>('commercial-toast', { detail: { message, tone } }));
}

function getView(pathname: string): View {
  if (pathname.endsWith('/agenda')) return 'agenda';
  if (pathname.endsWith('/clientes')) return 'clientes';
  if (pathname.endsWith('/contratos')) return 'contratos';
  if (pathname.endsWith('/modelos')) return 'modelos';
  return 'overview';
}

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function capitalizeFirst(value: string) {
  return value.charAt(0).toLocaleUpperCase('pt-BR') + value.slice(1);
}

function startOfWeek(date: Date) {
  const offset = (date.getDay() + 6) % 7;
  return addDays(date, -offset);
}

function CommercialShell({ view, children, contracts, onExport, onReset, search, onSearch }: { view: View; children: ReactNode; contracts: CommercialContract[]; onExport: () => void; onReset: () => void; search: string; onSearch: (value: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const current = navigation.find((item) => item.view === view)!;
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 960px)');
    if (!menuOpen || !media.matches) {
      if (menuOpen && !media.matches) setMenuOpen(false);
      return;
    }
    const sidebar = sidebarRef.current;
    if (!sidebar) return;
    const focusable = () => Array.from(sidebar.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((element) => element.getClientRects().length > 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (!media.matches) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0];
      const last = elements.at(-1);
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !sidebar.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !sidebar.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    const onMediaChange = () => {
      if (!media.matches) closeMenu();
    };
    sidebar.querySelector<HTMLElement>('.commercial-sidebar__close')?.focus();
    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onMediaChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onMediaChange);
      triggerRef.current?.focus();
    };
  }, [menuOpen]);

  return (
    <div className={`commercial-shell${menuOpen ? ' is-menu-open' : ''}`}>
      <button className="commercial-backdrop" type="button" aria-label="Fechar menu" onClick={closeMenu} />
      <aside id="commercial-mobile-sidebar" ref={sidebarRef} className="commercial-sidebar" aria-label="Menu do sistema" role={menuOpen ? 'dialog' : undefined} aria-modal={menuOpen ? true : undefined}>
        <div className="commercial-sidebar__brand">
          <Link to={basePath}><span className="commercial-sidebar__mark">V</span><span><strong>VISTANOLOGY</strong><small>AGENDA & CONTRATOS</small></span></Link>
          <button className="commercial-sidebar__close" type="button" aria-label="Fechar menu" onClick={closeMenu}><X size={20} /></button>
        </div>
        <div className="commercial-sidebar__label">Ambiente</div>
        <nav className="commercial-sidebar__nav" aria-label="Navegação do sistema">
          {navigation.map(({ label, icon: Icon, path }) => (
            <NavLink key={path} to={path} end={path === basePath} className={({ isActive }) => isActive ? 'is-active' : undefined}>
              <Icon size={19} aria-hidden="true" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="commercial-sidebar__insight">
          <span><TrendingUp size={18} aria-hidden="true" /></span>
          <strong>Operação organizada</strong>
          <p>Reuniões, clientes e contratos no mesmo fluxo.</p>
        </div>
        <div className="commercial-sidebar__footer">
          <button type="button" onClick={onExport}><Download size={17} aria-hidden="true" /> Exportar dados</button>
          <button type="button" onClick={onReset}><RotateCcw size={17} aria-hidden="true" /> Restaurar demonstração</button>
          <div className="commercial-sidebar__profile"><span>VA</span><div><strong>Vistanology</strong><small>Administrador</small></div></div>
        </div>
      </aside>

      <div className="commercial-frame" inert={menuOpen ? true : undefined}>
        <header className="commercial-topbar">
          <div className="commercial-topbar__title">
            <button ref={triggerRef} className="commercial-menu-trigger" type="button" aria-label="Abrir menu" aria-expanded={menuOpen} aria-controls="commercial-mobile-sidebar" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
            <div><small>Sistemas / Agenda & Contratos</small><strong>{current.label}</strong></div>
          </div>
          <form className="commercial-search" role="search" onSubmit={(event) => {
            event.preventDefault();
            const query = search.trim();
            const matchesContract = Boolean(query) && contracts.some((contract) => matchesContractSearch(contract, query));
            navigate(matchesContract ? `${basePath}/contratos?q=${encodeURIComponent(query)}` : `${basePath}/clientes`);
          }}>
            <Search size={17} aria-hidden="true" /><label className="sr-only" htmlFor="commercial-search">Buscar cliente ou contrato</label><input id="commercial-search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar cliente ou contrato" />
          </form>
          <div className="commercial-topbar__actions"><span className="commercial-demo-badge"><span /> Demonstração local</span><button type="button" aria-label="Notificações" onClick={() => dispatchCommercialToast('Nenhuma notificação pendente.')}><Bell size={19} /></button><span className="commercial-avatar">VA</span></div>
        </header>
        <div className="commercial-workspace">{children}</div>
      </div>
    </div>
  );
}

function Dialog({ title, eyebrow, onClose, children, wide = false }: { title: string; eyebrow?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} className={`commercial-dialog${wide ? ' commercial-dialog--wide' : ''}`} aria-labelledby="commercial-dialog-title" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="commercial-dialog__panel">
        <header className="commercial-dialog__header"><div>{eyebrow && <p>{eyebrow}</p>}<h2 id="commercial-dialog-title">{title}</h2></div><button className="icon-button" type="button" aria-label="Fechar" onClick={onClose}><X size={20} /></button></header>
        {children}
      </div>
    </dialog>
  );
}

function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return <div className="commercial-empty"><span><Icon size={25} aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p>{action}</div>;
}

function OverviewView({ data, onNewMeeting, onNewContract, onOpenContract }: { data: CommercialData; onNewMeeting: () => void; onNewContract: () => void; onOpenContract: (id: string) => void }) {
  const navigate = useNavigate();
  const upcoming = getUpcomingMeetings(data.meetings);
  const activeClients = data.clients.filter((client) => client.status === 'active').length;
  const pipeline = data.contracts.filter((contract) => contract.status === 'sent' || contract.status === 'draft').reduce((total, contract) => total + contract.value, 0);
  const accepted = data.contracts.filter((contract) => contract.status === 'accepted').reduce((total, contract) => total + contract.value, 0);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <>
      <section className="commercial-welcome">
        <div><p className="commercial-eyebrow">{new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(new Date())}</p><h1>{greeting}, Vistanology.</h1><p>Sua operação comercial organizada e pronta para o próximo passo.</p></div>
        <div className="commercial-welcome__actions"><button className="button button--secondary" type="button" onClick={onNewContract}><FileText size={16} /> Novo contrato</button><button className="button button--primary" type="button" onClick={onNewMeeting}><Plus size={16} /> Nova reunião</button></div>
      </section>

      <section className="commercial-metrics" aria-label="Resumo comercial">
        <article><span className="commercial-metric__icon"><CalendarDays size={20} /></span><div><small>Próximas reuniões</small><strong>{upcoming.length}</strong><p>nos próximos dias</p></div></article>
        <article><span className="commercial-metric__icon"><Users size={20} /></span><div><small>Clientes ativos</small><strong>{activeClients}</strong><p>relacionamentos em curso</p></div></article>
        <article><span className="commercial-metric__icon commercial-metric__icon--gold"><DollarSign size={20} /></span><div><small>Pipeline</small><strong>{formatCurrency(pipeline)}</strong><p>em propostas e rascunhos</p></div></article>
        <article><span className="commercial-metric__icon commercial-metric__icon--green"><CheckCircle2 size={20} /></span><div><small>Contratos aceitos</small><strong>{formatCurrency(accepted)}</strong><p>fechados neste workspace</p></div></article>
      </section>

      <div className="commercial-dashboard-grid">
        <section className="commercial-panel commercial-panel--agenda">
          <header className="commercial-panel__header"><div><p>Agenda</p><h2>Próximos encontros</h2></div><Link to={`${basePath}/agenda`}>Ver agenda <ArrowUpRight size={15} /></Link></header>
          <div className="commercial-agenda-list">
            {upcoming.length ? upcoming.slice(0, 4).map((meeting) => (
              <article key={meeting.id}>
                <div className="commercial-agenda-list__date"><strong>{fromDateKey(meeting.date).getDate()}</strong><span>{new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(fromDateKey(meeting.date)).replace('.', '')}</span></div>
                <div className="commercial-agenda-list__info"><strong>{meeting.title}</strong><span>{meeting.clientName} · {meeting.time} · {meeting.duration} min</span></div>
                <span className={`status-badge status-badge--${meeting.status}`}>{meetingStatusLabels[meeting.status]}</span>
              </article>
            )) : <EmptyState icon={CalendarDays} title="Nenhuma reunião agendada" text="Crie um novo encontro para começar." action={<button className="button button--primary button--small" type="button" onClick={onNewMeeting}>Agendar reunião</button>} />}
          </div>
        </section>

        <section className="commercial-panel commercial-panel--pipeline">
          <header className="commercial-panel__header"><div><p>Contratos</p><h2>Pipeline comercial</h2></div><Link to={`${basePath}/contratos`}>Ver todos <ArrowUpRight size={15} /></Link></header>
          <div className="commercial-pipeline">
            {(['draft', 'sent', 'accepted'] as ContractStatus[]).map((status) => {
              const items = data.contracts.filter((contract) => contract.status === status);
              return <button key={status} type="button" onClick={() => navigate(`${basePath}/contratos?status=${status}`)}><span className={`status-dot status-dot--${status}`} /><div><strong>{contractStatusLabels[status]}</strong><small>{items.length} {items.length === 1 ? 'documento' : 'documentos'}</small></div><b>{formatCurrency(items.reduce((total, contract) => total + contract.value, 0))}</b></button>;
            })}
          </div>
          <button className="commercial-pipeline__action" type="button" onClick={onNewContract}><Plus size={16} /> Criar proposta ou contrato</button>
        </section>
      </div>

      <section className="commercial-panel commercial-recent-contracts">
        <header className="commercial-panel__header"><div><p>Atividade recente</p><h2>Últimos contratos</h2></div><Link to={`${basePath}/contratos`}>Abrir central <ArrowUpRight size={15} /></Link></header>
        <div className="commercial-table-wrap">
          <table className="commercial-table commercial-table--contracts">
            <colgroup><col /><col /><col /><col /><col /><col className="commercial-table__actions-column" /></colgroup>
            <thead><tr><th scope="col">Contrato</th><th scope="col">Cliente</th><th scope="col">Valor</th><th scope="col">Status</th><th scope="col">Validade</th><th scope="col">Ações</th></tr></thead>
            <tbody>
              {data.contracts.slice(0, 4).map((contract) => (
                <tr key={contract.id}>
                  <td data-label="Contrato"><button className="commercial-table__title" type="button" onClick={() => onOpenContract(contract.id)}><span><FileText size={16} /></span><div><strong>{contract.title}</strong><small>{contract.number}</small></div></button></td>
                  <td data-label="Cliente">{contract.clientName}</td>
                  <td data-label="Valor"><strong className="commercial-table__value">{formatCurrency(contract.value)}</strong></td>
                  <td data-label="Status"><span className={`status-badge status-badge--${contract.status}`}>{contractStatusLabels[contract.status]}</span></td>
                  <td data-label="Validade">{formatCommercialDate(contract.validUntil)}</td>
                  <td data-label="Ações"><button className="icon-button" type="button" aria-label={`Abrir ${contract.title}`} onClick={() => onOpenContract(contract.id)}><ArrowUpRight size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="commercial-compact-contracts">
          {data.contracts.slice(0, 4).map((contract) => (
            <article key={contract.id}>
              <header><span className="commercial-contract-card__icon"><FileText size={18} /></span><span className={`status-badge status-badge--${contract.status}`}>{contractStatusLabels[contract.status]}</span></header>
              <small>{contract.number}</small>
              <h3>{contract.title}</h3>
              <p>{contract.clientName}</p>
              <div><strong>{formatCurrency(contract.value)}</strong><span>válido até {formatCommercialDate(contract.validUntil)}</span></div>
              <button type="button" onClick={() => onOpenContract(contract.id)}>Abrir documento <ArrowUpRight size={15} /></button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function AgendaView({ data, onNew, onEdit, onDelete, onStatus }: { data: CommercialData; onNew: () => void; onEdit: (meeting: CommercialMeeting) => void; onDelete: (meeting: CommercialMeeting) => void; onStatus: (meeting: CommercialMeeting, status: CommercialMeeting['status']) => void }) {
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));
  const today = toDateKey(new Date());
  const selected = fromDateKey(selectedDate);
  const weekStart = startOfWeek(selected);
  const week = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const meetings = data.meetings.filter((meeting) => meeting.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <header className="commercial-page-header"><div><p className="commercial-eyebrow">Organize seu tempo</p><h1>Agenda de reuniões</h1><p>Visualize encontros, confirme presenças e mantenha o contexto de cada conversa.</p></div><button className="button button--primary" type="button" onClick={onNew}><Plus size={16} /> Nova reunião</button></header>
      <section className="commercial-panel commercial-calendar">
        <header className="commercial-calendar__header"><div><button className="icon-button" type="button" aria-label="Semana anterior" onClick={() => setSelectedDate(toDateKey(addDays(selected, -7)))}><ChevronLeft size={18} /></button><h2>{capitalizeFirst(new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(selected))}</h2><button className="icon-button" type="button" aria-label="Próxima semana" onClick={() => setSelectedDate(toDateKey(addDays(selected, 7)))}><ChevronRight size={18} /></button></div><button className="button button--secondary button--small" type="button" onClick={() => setSelectedDate(today)}>Hoje</button></header>
        <div className="commercial-week">
          {week.map((date) => {
            const key = toDateKey(date);
            const count = data.meetings.filter((meeting) => meeting.date === key && meeting.status !== 'cancelled').length;
            return <button key={key} type="button" className={`${key === selectedDate ? 'is-selected' : ''}${key === today ? ' is-today' : ''}`} aria-current={key === today ? 'date' : undefined} aria-pressed={key === selectedDate} onClick={() => setSelectedDate(key)}><small>{new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date).replace('.', '')}</small><strong>{date.getDate()}</strong><span>{count ? `${count} ${count === 1 ? 'reunião' : 'reuniões'}` : 'livre'}</span></button>;
          })}
        </div>
        <div className="commercial-day-heading"><div><h3>{capitalizeFirst(new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(selected))}</h3><p>{meetings.length} {meetings.length === 1 ? 'encontro agendado' : 'encontros agendados'}</p></div><span><Clock3 size={16} /> Horário local</span></div>
        <div className="commercial-timeline">
          {meetings.length ? meetings.map((meeting) => (
            <article className={`commercial-timeline__item${meeting.status === 'cancelled' ? ' is-cancelled' : ''}`} key={meeting.id}>
              <div className="commercial-timeline__time"><strong>{meeting.time}</strong><span>{meeting.duration} min</span></div>
              <div className="commercial-timeline__card"><div className="commercial-timeline__top"><div><span className={`status-badge status-badge--${meeting.status}`}>{meetingStatusLabels[meeting.status]}</span><h3>{meeting.title}</h3><p>{meeting.clientName} · {meeting.email || 'sem e-mail informado'}</p></div><span className="commercial-timeline__modality">{meeting.modality === 'online' ? <Video size={16} /> : <MapPin size={16} />}{meeting.modality === 'online' ? 'Online' : 'Presencial'}</span></div>{meeting.notes && <p className="commercial-timeline__notes">{meeting.notes}</p>}<div className="commercial-timeline__actions">{meeting.status === 'pending' && <button type="button" onClick={() => onStatus(meeting, 'confirmed')}><Check size={14} /> Confirmar</button>}{meeting.status === 'confirmed' && <button type="button" onClick={() => onStatus(meeting, 'completed')}><CheckCircle2 size={14} /> Concluir</button>}<button type="button" onClick={() => onEdit(meeting)}><Pencil size={14} /> Editar</button>{meeting.status !== 'cancelled' && <button type="button" onClick={() => onStatus(meeting, 'cancelled')}><X size={14} /> Cancelar</button>}<button className="is-danger" type="button" aria-label={`Excluir ${meeting.title}`} onClick={() => onDelete(meeting)}><Trash2 size={14} /> Excluir</button></div></div>
            </article>
          )) : <EmptyState icon={CalendarDays} title="Este dia está livre" text="Aproveite para organizar uma nova conversa." action={<button className="button button--primary button--small" type="button" onClick={onNew}><Plus size={15} /> Agendar neste dia</button>} />}
        </div>
      </section>
    </>
  );
}

function ClientsView({ data, search, onSearch, onNew, onEdit, onDelete }: { data: CommercialData; search: string; onSearch: (value: string) => void; onNew: () => void; onEdit: (client: CommercialClient) => void; onDelete: (client: CommercialClient) => void }) {
  const normalized = search.trim().toLocaleLowerCase('pt-BR');
  const clients = data.clients.filter((client) => `${client.name} ${client.company} ${client.email}`.toLocaleLowerCase('pt-BR').includes(normalized));
  return (
    <>
      <header className="commercial-page-header"><div><p className="commercial-eyebrow">Relacionamentos</p><h1>Clientes</h1><p>Centralize contatos, estágio e histórico de cada relacionamento.</p></div><button className="button button--primary" type="button" onClick={onNew}><UserPlus size={16} /> Novo cliente</button></header>
      <section className="commercial-panel commercial-clients">
        <header className="commercial-list-toolbar"><div className="commercial-search commercial-search--inline"><Search size={17} /><label className="sr-only" htmlFor="client-search">Buscar clientes</label><input id="client-search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar por nome, empresa ou e-mail" /></div><span>{clients.length} {clients.length === 1 ? 'cliente' : 'clientes'}</span></header>
        {clients.length ? <div className="commercial-client-list">{clients.map((client) => {
          const meetings = data.meetings.filter((meeting) => meeting.clientId === client.id).length;
          const contracts = data.contracts.filter((contract) => contract.clientId === client.id);
          return <article key={client.id} className="commercial-client-card"><div className="commercial-client-card__identity"><span className="commercial-client-avatar">{initials(client.name)}</span><div><h2>{client.name}</h2><p>{client.company || 'Sem empresa informada'}</p></div><span className={`status-badge status-badge--${client.status}`}>{clientStatusLabels[client.status]}</span></div><div className="commercial-client-card__contact"><span>{client.email || 'Sem e-mail'}</span><span>{client.phone || 'Sem telefone'}</span></div>{client.notes && <p className="commercial-client-card__notes">{client.notes}</p>}<footer><div><span><strong>{meetings}</strong> reuniões</span><span><strong>{contracts.length}</strong> contratos</span><span><strong>{formatCurrency(contracts.reduce((total, contract) => total + contract.value, 0))}</strong> em contratos</span></div><div><button className="icon-button" type="button" aria-label={`Editar ${client.name}`} onClick={() => onEdit(client)}><Pencil size={16} /></button><button className="icon-button icon-button--danger" type="button" aria-label={`Excluir ${client.name}`} onClick={() => onDelete(client)}><Trash2 size={16} /></button></div></footer></article>;
        })}</div> : <EmptyState icon={Users} title="Nenhum cliente encontrado" text="Ajuste a busca ou cadastre um novo contato." action={<button className="button button--primary button--small" type="button" onClick={onNew}><Plus size={15} /> Novo cliente</button>} />}
      </section>
    </>
  );
}

function ContractsView({ data, search, onSearch, onNew, onEdit, onOpen, onDelete }: { data: CommercialData; search: string; onSearch: (value: string) => void; onNew: () => void; onEdit: (contract: CommercialContract) => void; onOpen: (id: string) => void; onDelete: (contract: CommercialContract) => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const filter: 'all' | ContractStatus = requestedStatus === 'draft' || requestedStatus === 'sent' || requestedStatus === 'accepted' || requestedStatus === 'declined' ? requestedStatus : 'all';
  const setFilter = (value: 'all' | ContractStatus) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('status');
    else next.set('status', value);
    setSearchParams(next, { replace: true });
  };
  const contracts = data.contracts.filter((contract) => (filter === 'all' || contract.status === filter) && matchesContractSearch(contract, search));
  return (
    <>
      <header className="commercial-page-header"><div><p className="commercial-eyebrow">Documentos e propostas</p><h1>Contratos</h1><p>Crie, envie e acompanhe o aceite dos seus documentos comerciais.</p></div><button className="button button--primary" type="button" onClick={onNew}><Plus size={16} /> Novo contrato</button></header>
      <section className="commercial-panel commercial-contracts">
        <header className="commercial-list-toolbar commercial-list-toolbar--filters"><div className="commercial-search commercial-search--inline"><Search size={17} /><label className="sr-only" htmlFor="contract-search">Buscar contratos</label><input id="contract-search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar contrato, cliente ou número" /></div><div className="commercial-filter-chips" aria-label="Filtrar contratos">{([['all', 'Todos'], ['draft', 'Rascunhos'], ['sent', 'Enviados'], ['accepted', 'Aceitos']] as const).map(([value, label]) => <button key={value} type="button" className={filter === value ? 'is-active' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div></header>
        {contracts.length ? <div className="commercial-contract-grid">{contracts.map((contract) => <article className="commercial-contract-card" key={contract.id}><header><span className="commercial-contract-card__icon"><FileText size={21} /></span><span className={`status-badge status-badge--${contract.status}`}>{contractStatusLabels[contract.status]}</span></header><small>{contract.number}</small><h2>{contract.title}</h2><p>{contract.clientName}</p><div className="commercial-contract-card__value"><strong>{formatCurrency(contract.value)}</strong><span>válido até {formatCommercialDate(contract.validUntil)}</span></div><footer><button type="button" onClick={() => onOpen(contract.id)}>Abrir documento <ArrowUpRight size={15} /></button><div><button className="icon-button" type="button" aria-label={`Editar ${contract.title}`} onClick={() => onEdit(contract)}><Pencil size={15} /></button><button className="icon-button icon-button--danger" type="button" aria-label={`Excluir ${contract.title}`} onClick={() => onDelete(contract)}><Trash2 size={15} /></button></div></footer></article>)}</div> : <EmptyState icon={FileText} title="Nenhum contrato neste filtro" text="Escolha outro status ou crie um novo documento." action={<button className="button button--primary button--small" type="button" onClick={onNew}><Plus size={15} /> Novo contrato</button>} />}
      </section>
    </>
  );
}

function TemplatesView({ onUse }: { onUse: (template: ContractTemplate) => void }) {
  return (
    <>
      <header className="commercial-page-header"><div><p className="commercial-eyebrow">Comece com estrutura</p><h1>Modelos de contrato</h1><p>Bases editáveis para acelerar a criação de documentos comerciais.</p></div></header>
      <div className="commercial-template-grid">{contractTemplates.map((template, index) => <article className="commercial-template-card" key={template.id}><header><span>0{index + 1}</span><LayoutTemplate size={23} /></header><small>{template.category}</small><h2>{template.name}</h2><p>{template.description}</p><ul>{template.includes.map((item) => <li key={item}><Check size={15} /> {item}</li>)}</ul><button className="button button--primary button--full" type="button" onClick={() => onUse(template)}>Usar este modelo <ArrowUpRight size={16} /></button></article>)}</div>
      <div className="commercial-legal-note"><AlertCircle size={20} /><div><strong>Revisão antes do envio</strong><p>Os modelos são pontos de partida operacionais. Revise cláusulas, valores e requisitos legais com um profissional habilitado antes de usar em contratos reais.</p></div></div>
    </>
  );
}

function MeetingDialog({ item, clients, initialDate, onClose, onSave }: { item?: CommercialMeeting; clients: CommercialClient[]; initialDate?: string; onClose: () => void; onSave: (meeting: CommercialMeeting) => void }) {
  const [clientId, setClientId] = useState(item?.clientId ?? '');
  const [title, setTitle] = useState(item?.title ?? '');
  const [clientName, setClientName] = useState(item?.clientName ?? '');
  const [email, setEmail] = useState(item?.email ?? '');
  const [phone, setPhone] = useState(item?.phone ?? '');
  const [date, setDate] = useState(item?.date ?? initialDate ?? toDateKey(new Date()));
  const [time, setTime] = useState(item?.time ?? '09:00');
  const [duration, setDuration] = useState(item?.duration ?? 45);
  const [modality, setModality] = useState<CommercialMeeting['modality']>(item?.modality ?? 'online');
  const [status, setStatus] = useState<CommercialMeeting['status']>(item?.status ?? 'confirmed');
  const [notes, setNotes] = useState(item?.notes ?? '');

  const selectClient = (value: string) => {
    setClientId(value);
    const client = clients.find((item) => item.id === value);
    if (client) {
      setClientName(client.name);
      setEmail(client.email);
      setPhone(client.phone);
      if (!title) setTitle('Reunião comercial');
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave({ id: item?.id ?? makeId('meeting'), clientId: clientId || null, title: title.trim(), clientName: clientName.trim(), email: email.trim(), phone: phone.trim(), date, time, duration, modality, status, notes: notes.trim(), createdAt: item?.createdAt ?? new Date().toISOString() });
  };

  return <Dialog title={item ? 'Editar reunião' : 'Nova reunião'} eyebrow="Agenda comercial" onClose={onClose}><form className="commercial-form" onSubmit={submit}><div className="commercial-form__grid"><label>Cliente<select value={clientId} onChange={(event) => selectClient(event.target.value)}><option value="">Novo contato</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}{client.company ? ` · ${client.company}` : ''}</option>)}</select></label><label>Título da reunião<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Apresentação de proposta" /></label><label>Nome do contato<input required value={clientName} onChange={(event) => setClientName(event.target.value)} /></label><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nome@exemplo.com" /></label><label>Telefone<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Opcional" /></label><label>Data<input required type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><label>Horário<input required type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label><label>Duração<select value={duration} onChange={(event) => setDuration(Number(event.target.value))}><option value={30}>30 minutos</option><option value={45}>45 minutos</option><option value={60}>60 minutos</option><option value={90}>90 minutos</option></select></label><label>Modalidade<select value={modality} onChange={(event) => setModality(event.target.value as CommercialMeeting['modality'])}><option value="online">Online</option><option value="presential">Presencial</option></select></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as CommercialMeeting['status'])}>{Object.entries(meetingStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><label>Observações<textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Contexto, links ou próximos passos" /></label><footer className="commercial-form__footer"><button className="button button--secondary" type="button" onClick={onClose}>Cancelar</button><button className="button button--primary" type="submit"><Check size={16} /> Salvar reunião</button></footer></form></Dialog>;
}

function ClientDialog({ item, onClose, onSave }: { item?: CommercialClient; onClose: () => void; onSave: (client: CommercialClient) => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [company, setCompany] = useState(item?.company ?? '');
  const [email, setEmail] = useState(item?.email ?? '');
  const [phone, setPhone] = useState(item?.phone ?? '');
  const [status, setStatus] = useState<CommercialClient['status']>(item?.status ?? 'lead');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const submit = (event: FormEvent) => { event.preventDefault(); onSave({ id: item?.id ?? makeId('client'), name: name.trim(), company: company.trim(), email: email.trim(), phone: phone.trim(), status, notes: notes.trim(), createdAt: item?.createdAt ?? new Date().toISOString() }); };
  return <Dialog title={item ? 'Editar cliente' : 'Novo cliente'} eyebrow="Relacionamento" onClose={onClose}><form className="commercial-form" onSubmit={submit}><div className="commercial-form__grid"><label>Nome completo<input required value={name} onChange={(event) => setName(event.target.value)} /></label><label>Empresa<input value={company} onChange={(event) => setCompany(event.target.value)} /></label><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nome@exemplo.com" /></label><label>Telefone<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Opcional" /></label><label>Estágio<select value={status} onChange={(event) => setStatus(event.target.value as CommercialClient['status'])}>{Object.entries(clientStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><label>Observações<textarea rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Preferências, contexto e histórico" /></label><footer className="commercial-form__footer"><button className="button button--secondary" type="button" onClick={onClose}>Cancelar</button><button className="button button--primary" type="submit"><Check size={16} /> Salvar cliente</button></footer></form></Dialog>;
}

type ContractFormValues = { clientId: string | null; clientName: string; clientEmail: string; title: string; templateId: string; value: number; validUntil: string; content: string };

function ContractDialog({ item, template, clients, onClose, onSave }: { item?: CommercialContract; template?: ContractTemplate; clients: CommercialClient[]; onClose: () => void; onSave: (values: ContractFormValues) => void }) {
  const initialTemplate = template ?? contractTemplates.find((entry) => entry.id === item?.templateId) ?? contractTemplates[0];
  const [clientId, setClientId] = useState(item?.clientId ?? '');
  const [clientName, setClientName] = useState(item?.clientName ?? '');
  const [clientEmail, setClientEmail] = useState(item?.clientEmail ?? '');
  const [title, setTitle] = useState(item?.title ?? '');
  const [templateId, setTemplateId] = useState(initialTemplate.id);
  const [value, setValue] = useState(item ? String(item.value) : '');
  const [validUntil, setValidUntil] = useState(item?.validUntil ?? toDateKey(addDays(new Date(), 15)));
  const [content, setContent] = useState(item?.content ?? renderContractTemplate(initialTemplate.content, { cliente: '', empresa: '', servico: '', valor: '' }));

  const selectClient = (selected: string) => {
    setClientId(selected);
    const client = clients.find((entry) => entry.id === selected);
    if (client) { setClientName(client.name); setClientEmail(client.email); }
  };

  const selectTemplate = (selected: string) => {
    setTemplateId(selected);
    const next = contractTemplates.find((entry) => entry.id === selected);
    if (next) setContent(renderContractTemplate(next.content, { cliente: clientName, empresa: clients.find((entry) => entry.id === clientId)?.company ?? '', servico: title, valor: value ? formatCurrency(Number(value)) : '' }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue) || numericValue <= 0) return;
    onSave({ clientId: clientId || null, clientName: clientName.trim(), clientEmail: clientEmail.trim(), title: title.trim(), templateId, value: numericValue, validUntil, content });
  };

  return <Dialog title={item ? 'Editar contrato' : 'Novo contrato'} eyebrow="Documento comercial" onClose={onClose} wide><form className="commercial-form" onSubmit={submit}><div className="commercial-form__grid"><label>Cliente<select value={clientId} onChange={(event) => selectClient(event.target.value)}><option value="">Informar manualmente</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}{client.company ? ` · ${client.company}` : ''}</option>)}</select></label><label>Nome do contratante<input required value={clientName} onChange={(event) => setClientName(event.target.value)} /></label><label>E-mail<input type="email" value={clientEmail} onChange={(event) => setClientEmail(event.target.value)} placeholder="nome@exemplo.com" /></label><label>Modelo<select value={templateId} onChange={(event) => selectTemplate(event.target.value)}>{contractTemplates.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label><label>Título do documento<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Desenvolvimento de site" /></label><label>Valor (R$)<input required min="0.01" step="0.01" type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label><label>Validade<input required type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} /></label></div><label>Conteúdo do contrato<textarea className="commercial-form__document" rows={16} required value={content} onChange={(event) => setContent(event.target.value)} /></label><p className="commercial-form__hint"><AlertCircle size={15} /> Revise o conteúdo antes de enviar. Este modelo não substitui orientação jurídica.</p><footer className="commercial-form__footer"><button className="button button--secondary" type="button" onClick={onClose}>Cancelar</button><button className="button button--primary" type="submit"><Check size={16} /> Salvar contrato</button></footer></form></Dialog>;
}

function ContractDetailsDialog({ contract, onClose, onEdit, onDelete, onSend, onCopy }: { contract: CommercialContract; onClose: () => void; onEdit: () => void; onDelete: () => void; onSend: () => void; onCopy: () => void }) {
  return <Dialog title="Detalhes do contrato" eyebrow={contract.number} onClose={onClose} wide><div className="commercial-contract-details"><ContractDocument contract={contract} /><footer className="commercial-contract-details__actions"><button className="button button--secondary" type="button" onClick={onCopy}><Copy size={16} /> Copiar link</button><button className="icon-button icon-button--danger" type="button" aria-label="Excluir contrato" onClick={onDelete}><Trash2 size={17} /></button><button className="icon-button" type="button" aria-label="Editar contrato" onClick={onEdit}><Pencil size={17} /></button>{contract.status === 'draft' ? <button className="button button--primary" type="button" onClick={onSend}><Send size={16} /> Marcar como enviado</button> : contract.status === 'sent' ? <a className="button button--primary" href={`${import.meta.env.BASE_URL}contrato/${contract.id}`} target="_blank" rel="noreferrer">Abrir aceite <ExternalLink size={16} /></a> : <span className="commercial-contract-details__done"><CheckCircle2 size={17} /> {contractStatusLabels[contract.status]}</span>}</footer></div></Dialog>;
}

export function CommercialPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = getView(location.pathname);
  const [data, setData] = useState<CommercialData>(loadCommercialData);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [search, setSearch] = useState('');
  const contractQuery = searchParams.get('q') ?? '';

  useEffect(() => {
    if (view === 'contratos') setSearch(contractQuery);
  }, [view, contractQuery]);

  const updateSearch = (value: string) => {
    setSearch(value);
    if (view !== 'contratos') return;
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const notify = (message: string, tone: 'success' | 'error' = 'success') => setToast({ id: Date.now(), message, tone });
  useEffect(() => {
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail || typeof detail.message !== 'string' || !['success', 'error'].includes(detail.tone)) return;
      setToast({ id: Date.now(), ...detail });
    };
    window.addEventListener('commercial-toast', listener);
    return () => window.removeEventListener('commercial-toast', listener);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const commit = (next: CommercialData, message: string) => {
    if (!saveCommercialData(next)) { notify('Não foi possível salvar os dados neste navegador.', 'error'); return false; }
    setData(next);
    notify(message);
    return true;
  };

  const saveMeeting = (meeting: CommercialMeeting) => {
    const exists = data.meetings.some((item) => item.id === meeting.id);
    if (commit({ ...data, meetings: exists ? data.meetings.map((item) => item.id === meeting.id ? meeting : item) : [...data.meetings, meeting] }, exists ? 'Reunião atualizada.' : 'Reunião agendada.')) setModal(null);
  };

  const saveClient = (client: CommercialClient) => {
    const exists = data.clients.some((item) => item.id === client.id);
    if (commit({ ...data, clients: exists ? data.clients.map((item) => item.id === client.id ? client : item) : [...data.clients, client] }, exists ? 'Cliente atualizado.' : 'Cliente cadastrado.')) setModal(null);
  };

  const saveContract = (values: ContractFormValues) => {
    const current = modal?.type === 'contract' ? modal.item : undefined;
    const selectedTemplate = contractTemplates.find((template) => template.id === values.templateId) ?? contractTemplates[0];
    const company = data.clients.find((client) => client.id === values.clientId)?.company ?? '';
    const now = new Date();
    const year = String(now.getFullYear());
    const contract: CommercialContract = current
      ? { ...current, ...values, updatedAt: now.toISOString() }
      : { ...createCommercialContract(selectedTemplate, { clientName: values.clientName, company, title: values.title, value: values.value, validUntil: values.validUntil }, data.contracts, now, data.contractSequences[year] ?? 0), ...values };
    const contractSequences = current
      ? data.contractSequences
      : { ...data.contractSequences, [year]: Number(contract.number.slice(`VST-${year}-`.length)) };
    if (commit({ ...data, contractSequences, contracts: current ? data.contracts.map((item) => item.id === current.id ? contract : item) : [...data.contracts, contract] }, current ? 'Contrato atualizado.' : 'Contrato criado como rascunho.')) setModal(null);
  };

  const deleteMeeting = (meeting: CommercialMeeting) => {
    if (!window.confirm(`Excluir a reunião “${meeting.title}”?`)) return;
    commit({ ...data, meetings: data.meetings.filter((item) => item.id !== meeting.id) }, 'Reunião excluída.');
  };

  const deleteClient = (client: CommercialClient) => {
    if (!window.confirm(`Excluir ${client.name}? Reuniões e contratos vinculados serão mantidos.`)) return;
    commit({ ...data, clients: data.clients.filter((item) => item.id !== client.id) }, 'Cliente excluído.');
  };

  const deleteContract = (contract: CommercialContract) => {
    if (!window.confirm(`Excluir o contrato “${contract.title}”?`)) return;
    if (commit({ ...data, contracts: data.contracts.filter((item) => item.id !== contract.id) }, 'Contrato excluído.')) setModal(null);
  };

  const updateMeetingStatus = (meeting: CommercialMeeting, status: CommercialMeeting['status']) => {
    commit({ ...data, meetings: data.meetings.map((item) => item.id === meeting.id ? { ...item, status } : item) }, 'Status da reunião atualizado.');
  };

  const sendContract = (contract: CommercialContract) => {
    const timestamp = new Date().toISOString();
    commit({ ...data, contracts: data.contracts.map((item) => item.id === contract.id ? { ...item, status: 'sent', sentAt: timestamp, updatedAt: timestamp } : item) }, 'Contrato marcado como enviado.');
  };

  const copyContractLink = async (contract: CommercialContract) => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL}contrato/${contract.id}`;
    try {
      await navigator.clipboard.writeText(url);
      notify('Link do contrato copiado.');
    } catch {
      notify('Não foi possível copiar. Abra o documento e use o endereço do navegador.', 'error');
    }
  };

  const exportData = () => {
    downloadFile(JSON.stringify(data, null, 2), `vistanology-agenda-contratos-${toDateKey(new Date())}.json`, 'application/json');
    notify('Backup dos dados exportado.');
  };

  const resetDemo = () => {
    if (!window.confirm('Restaurar os dados fictícios de demonstração? Alterações locais serão substituídas.')) return;
    const next = resetCommercialData();
    setData(next);
    setSearch('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
    setModal(null);
    notify('Demonstração restaurada.');
  };

  const selectedContract = modal?.type === 'contract-details' ? data.contracts.find((contract) => contract.id === modal.id) : undefined;
  const metrics = useMemo(() => data.contracts.length, [data.contracts.length]);

  return (
    <CommercialShell view={view} contracts={data.contracts} onExport={exportData} onReset={resetDemo} search={search} onSearch={updateSearch}>
      <Seo title="Agenda & Contratos" description="Sistema comercial Vistanology para organizar clientes, reuniões, propostas e contratos com aceite digital." path={location.pathname} noIndex />
      <div className="commercial-content" data-contract-count={metrics}>
        {view === 'overview' && <OverviewView data={data} onNewMeeting={() => setModal({ type: 'meeting' })} onNewContract={() => setModal({ type: 'contract' })} onOpenContract={(id) => setModal({ type: 'contract-details', id })} />}
        {view === 'agenda' && <AgendaView data={data} onNew={() => setModal({ type: 'meeting' })} onEdit={(item) => setModal({ type: 'meeting', item })} onDelete={deleteMeeting} onStatus={updateMeetingStatus} />}
        {view === 'clientes' && <ClientsView data={data} search={search} onSearch={setSearch} onNew={() => setModal({ type: 'client' })} onEdit={(item) => setModal({ type: 'client', item })} onDelete={deleteClient} />}
        {view === 'contratos' && <ContractsView data={data} search={search} onSearch={updateSearch} onNew={() => setModal({ type: 'contract' })} onEdit={(item) => setModal({ type: 'contract', item })} onOpen={(id) => setModal({ type: 'contract-details', id })} onDelete={deleteContract} />}
        {view === 'modelos' && <TemplatesView onUse={(template) => setModal({ type: 'contract', template })} />}
      </div>

      {modal?.type === 'meeting' && <MeetingDialog item={modal.item} clients={data.clients} onClose={() => setModal(null)} onSave={saveMeeting} />}
      {modal?.type === 'client' && <ClientDialog item={modal.item} onClose={() => setModal(null)} onSave={saveClient} />}
      {modal?.type === 'contract' && <ContractDialog item={modal.item} template={modal.template} clients={data.clients} onClose={() => setModal(null)} onSave={saveContract} />}
      {modal?.type === 'contract-details' && selectedContract && <ContractDetailsDialog contract={selectedContract} onClose={() => setModal(null)} onEdit={() => setModal({ type: 'contract', item: selectedContract })} onDelete={() => deleteContract(selectedContract)} onSend={() => sendContract(selectedContract)} onCopy={() => copyContractLink(selectedContract)} />}
      {toast && <div className={`commercial-toast commercial-toast--${toast.tone}`} role={toast.tone === 'error' ? 'alert' : 'status'}>{toast.tone === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}<span>{toast.message}</span><button type="button" aria-label="Fechar aviso" onClick={() => setToast(null)}><X size={16} /></button></div>}
    </CommercialShell>
  );
}
