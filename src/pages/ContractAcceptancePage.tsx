import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, FileCheck2, FileText, ShieldCheck } from 'lucide-react';
import { isContractExpired, type CommercialContract } from '../data/commercial';
import { loadCommercialData, saveCommercialData } from '../lib/commercialStorage';
import { ContractDocument } from '../components/commercial/ContractDocument';
import { Seo } from '../components/Seo';

export function ContractAcceptancePage() {
  const { id } = useParams();
  const [contract, setContract] = useState<CommercialContract | undefined>(() => loadCommercialData().contracts.find((item) => item.id === id));
  const [error, setError] = useState('');
  const [justAccepted, setJustAccepted] = useState(false);
  const expired = contract ? isContractExpired(contract.validUntil) : false;

  const accept = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contract || contract.status !== 'sent') return;
    const data = loadCommercialData();
    const current = data.contracts.find((item) => item.id === contract.id);
    if (!current) {
      setError('Este contrato não está mais disponível neste navegador.');
      return;
    }
    if (current.status !== 'sent') {
      setContract(current);
      setError('Este contrato não está mais disponível para aceite.');
      return;
    }
    if (isContractExpired(current.validUntil)) {
      setContract(current);
      setError('O prazo de aceite expirou. Este contrato não pode mais ser aceito.');
      return;
    }

    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    if (current.clientEmail && current.clientEmail.toLowerCase() !== email.toLowerCase()) {
      setError('Informe o e-mail cadastrado para este contrato.');
      return;
    }

    const now = new Date().toISOString();
    const accepted: CommercialContract = {
      ...current,
      status: 'accepted',
      acceptedAt: now,
      acceptedBy: name,
      acceptanceEmail: email,
      updatedAt: now,
    };
    data.contracts = data.contracts.map((item) => item.id === contract.id ? accepted : item);

    if (!saveCommercialData(data)) {
      setError('Não foi possível registrar o aceite neste navegador.');
      return;
    }

    setContract(accepted);
    setError('');
    setJustAccepted(true);
  };

  return (
    <div className="acceptance-shell">
      <Seo path={id ? `/contrato/${id}` : '/contrato'} title="Revisar e aceitar contrato" description="Revise os termos e registre sua concordância com o contrato Vistanology." noIndex />
      <header className="acceptance-header">
        <div className="acceptance-header__brand">
          <span aria-hidden="true">V</span>
          <div><strong>VISTANOLOGY</strong><small>CONTRATOS</small></div>
        </div>
        <span>Ambiente demonstrativo · dados locais</span>
      </header>

      {!contract ? (
        <div className="acceptance-not-found">
          <FileText size={38} aria-hidden="true" />
          <h1>Contrato não encontrado</h1>
          <p>Este link não corresponde a um contrato salvo neste navegador.</p>
        </div>
      ) : (
        <div className="acceptance-main">
          <section className="acceptance-intro">
            <p className="eyebrow">{justAccepted ? 'Aceite registrado' : 'Revisão do documento'}</p>
            <h1>{justAccepted ? 'Tudo certo para começar.' : 'Clareza antes de qualquer compromisso.'}</h1>
            <p>Leia o documento com atenção. Seu aceite será registrado junto ao contrato neste ambiente de demonstração.</p>
          </section>

          <div className="acceptance-layout">
            <ContractDocument contract={contract} />

            <aside className="acceptance-card" aria-label="Aceite do contrato">
              {contract.status === 'sent' && expired ? (
                <div className="commercial-legal-note acceptance-legal-note">
                  <FileText size={17} aria-hidden="true" />
                  <div><strong>Contrato expirado</strong><p>O prazo para aceite terminou. Peça ao responsável um novo documento ou uma nova validade.</p>{error && <p className="acceptance-error" role="alert">{error}</p>}</div>
                </div>
              ) : contract.status === 'sent' ? (
                <>
                  <h2>Registrar aceite</h2>
                  <p>Preencha seus dados e confirme que leu e concorda com os termos apresentados.</p>
                  <form className="acceptance-form" onSubmit={accept}>
                    <label>Nome completo<input name="name" autoComplete="name" required maxLength={100} placeholder="Seu nome" /></label>
                    <label>E-mail cadastrado<input name="email" type="email" autoComplete="email" required maxLength={160} placeholder={contract.clientEmail || 'voce@exemplo.com'} /></label>
                    <label className="acceptance-form__check"><input type="checkbox" required /><span>Li e concordo com os termos deste contrato.</span></label>
                    {error && <p className="acceptance-error" role="alert">{error}</p>}
                    <button className="button button--small" type="submit"><FileCheck2 size={15} aria-hidden="true" /> Aceitar contrato</button>
                  </form>
                  <p className="acceptance-legal"><ShieldCheck size={12} aria-hidden="true" /> Esta demonstração não utiliza autenticação, assinatura eletrônica certificada ou envio automático de notificações.</p>
                </>
              ) : contract.status === 'accepted' ? (
                <div className="acceptance-success" role="status">
                  <span><CheckCircle2 size={30} aria-hidden="true" /></span>
                  <h2>{justAccepted ? 'Aceite concluído.' : 'Contrato aceito.'}</h2>
                  <p>O registro de concordância está anexado ao documento. Uma cópia poderá ser compartilhada pelas partes.</p>
                </div>
              ) : contract.status === 'draft' ? (
                <div className="commercial-legal-note acceptance-legal-note">
                  <FileText size={17} aria-hidden="true" />
                  <div><strong>Contrato ainda não enviado</strong><p>Peça ao responsável para marcar este documento como enviado antes de solicitar o aceite.</p></div>
                </div>
              ) : (
                <div className="commercial-legal-note acceptance-legal-note">
                  <FileText size={17} aria-hidden="true" />
                  <div><strong>Contrato recusado</strong><p>Este documento foi recusado e não está disponível para novo aceite.</p></div>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
