import { ImagePlus, LoaderCircle, Plus, RotateCcw } from 'lucide-react';
import { getSpecialtyPreset, projectPresets, type Faq, type Service, type SiteProject } from '../../data/studio';
import { normalizeInstagram, normalizePhone, normalizeWhatsapp } from '../../lib/contact';
import { EditorGroup, EditorRepeatable, TextField, moveItem } from './EditorFields';

type ContentPanelProps = {
  project: SiteProject;
  onChange: (project: SiteProject) => void;
  onApplyPreset: () => void;
  onChoosePhoto: () => void;
  processingImage: boolean;
  imageError: string;
};

export function ContentPanel({ project, onChange, onApplyPreset, onChoosePhoto, processingImage, imageError }: ContentPanelProps) {
  const preset = getSpecialtyPreset(project.profile.specialty, project.contactMode);
  const social = project.contactMode === 'social';
  const business = project.segment === 'business';
  const whatsapp = normalizeWhatsapp(project.contact.whatsapp);
  const instagram = normalizeInstagram(project.contact.instagram);
  const whatsappInvalid = Boolean(project.contact.whatsapp.trim()) && !whatsapp;
  const instagramInvalid = Boolean(project.contact.instagram.trim()) && !instagram;
  const phoneInvalid = !social && Boolean(project.contact.phone.trim()) && !normalizePhone(project.contact.phone);
  const updateProfile = (key: keyof SiteProject['profile'], value: string) => onChange({ ...project, profile: { ...project.profile, [key]: value } });
  const updateContent = (key: keyof SiteProject['content'], value: SiteProject['content'][typeof key]) => onChange({ ...project, content: { ...project.content, [key]: value } });
  const updateContact = (key: keyof SiteProject['contact'], value: string) => onChange({ ...project, contact: { ...project.contact, [key]: value } });

  const updateService = (id: string, key: keyof Omit<Service, 'id'>, value: string) => {
    updateContent('services', project.content.services.map((service) => service.id === id ? { ...service, [key]: value } : service));
  };
  const updateFaq = (id: string, key: keyof Omit<Faq, 'id'>, value: string) => {
    updateContent('faqs', project.content.faqs.map((faq) => faq.id === id ? { ...faq, [key]: value } : faq));
  };
  const updateHighlight = (id: string, key: 'title' | 'description', value: string) => {
    updateContent('highlights', project.content.highlights.map((highlight) => highlight.id === id ? { ...highlight, [key]: value } : highlight));
  };

  return (
    <>
      <EditorGroup title="Profissional" description="Os dados que aparecem no topo e na apresentação.">
        <TextField label="Nome do profissional" value={project.profile.doctorName} onChange={(value) => updateProfile('doctorName', value)} />
        <TextField label="Cargo" value={project.profile.role} onChange={(value) => updateProfile('role', value)} placeholder={business ? 'Ex.: Chef de cozinha' : social ? 'Ex.: Personal trainer' : 'Ex.: Cardiologista'} />
        <TextField label={business ? 'Nome da marca ou estúdio' : 'Nome da clínica ou marca'} value={project.profile.clinicName} onChange={(value) => updateProfile('clinicName', value)} help={social ? 'Opcional. Se ficar vazio, o site usa o nome do profissional.' : undefined} />
        <TextField label={social ? 'Profissão ou especialidade' : business ? 'Serviço ou área de atuação' : 'Especialidade'} value={project.profile.specialty} onChange={(value) => updateProfile('specialty', value)} list="specialty-options" help="Escolha uma sugestão ou digite qualquer área de atuação." />
        <datalist id="specialty-options">{projectPresets.map((item) => <option key={item.id} value={item.name} />)}</datalist>
        {preset && <button className="editor-helper-button" type="button" onClick={onApplyPreset}><RotateCcw size={15} aria-hidden="true" /> Aplicar sugestões de {preset.name}</button>}
      </EditorGroup>

      <EditorGroup title="Foto principal" description={business ? 'Use um retrato vertical ou uma imagem do seu trabalho, de boa qualidade.' : 'Use um retrato vertical ou uma imagem clínica de boa qualidade.'}>
        <div className="editor-photo">
          <img src={project.profile.photo} alt="Prévia da foto principal" />
          <div><strong>Foto do profissional</strong><small>JPG, PNG ou WebP · até 12 MB</small><button className="button button--secondary button--small" type="button" onClick={onChoosePhoto} disabled={processingImage}>{processingImage ? <LoaderCircle className="spin" size={15} aria-hidden="true" /> : <ImagePlus size={15} aria-hidden="true" />} Trocar foto</button></div>
        </div>
        <TextField label="Descrição da foto" value={project.profile.photoAlt} onChange={(value) => updateProfile('photoAlt', value)} help="Importante para acessibilidade." />
        {imageError && <p className="form-note form-note--error" role="alert">{imageError}</p>}
      </EditorGroup>

      <EditorGroup title="Primeira impressão" description="O texto que apresenta o profissional acima da dobra.">
        <TextField label="Título principal" value={project.content.heroTitle} onChange={(value) => updateContent('heroTitle', value)} multiline />
        <TextField label="Descrição" value={project.content.heroDescription} onChange={(value) => updateContent('heroDescription', value)} multiline />
        <TextField label="Frase de assinatura" value={project.content.tagline} onChange={(value) => updateContent('tagline', value)} />
        <TextField label="Texto do botão principal" value={project.content.primaryCta} onChange={(value) => updateContent('primaryCta', value)} />
      </EditorGroup>

      <EditorGroup title="Serviços" description="Adicione, remova ou reordene a importância dos atendimentos.">
        {project.content.services.map((service, index) => (
          <EditorRepeatable key={service.id} title="Serviço" index={index} total={project.content.services.length} onRemove={() => updateContent('services', project.content.services.filter((item) => item.id !== service.id))} onMove={(direction) => updateContent('services', moveItem(project.content.services, index, index + direction))}>
            <TextField label="Título" value={service.title} onChange={(value) => updateService(service.id, 'title', value)} />
            <TextField label="Descrição" value={service.description} onChange={(value) => updateService(service.id, 'description', value)} multiline />
          </EditorRepeatable>
        ))}
        <button className="editor-add-button" type="button" onClick={() => updateContent('services', [...project.content.services, { id: crypto.randomUUID(), title: 'Novo serviço', description: social || business ? 'Descreva como este atendimento ajuda o cliente.' : 'Descreva como este atendimento ajuda o paciente.' }])}><Plus size={16} aria-hidden="true" /> Adicionar serviço</button>
      </EditorGroup>

      <EditorGroup title="Diferenciais" description="Uma faixa de confiança logo após a apresentação. Evite promessas de resultado.">
        {project.content.highlights.map((highlight, index) => (
          <EditorRepeatable key={highlight.id} title="Diferencial" index={index} total={project.content.highlights.length} onRemove={() => updateContent('highlights', project.content.highlights.filter((item) => item.id !== highlight.id))} onMove={(direction) => updateContent('highlights', moveItem(project.content.highlights, index, index + direction))}>
            <TextField label="Título" value={highlight.title} onChange={(value) => updateHighlight(highlight.id, 'title', value)} />
            <TextField label="Descrição" value={highlight.description} onChange={(value) => updateHighlight(highlight.id, 'description', value)} multiline />
          </EditorRepeatable>
        ))}
        <button className="editor-add-button" type="button" onClick={() => updateContent('highlights', [...project.content.highlights, { id: crypto.randomUUID(), title: 'Novo diferencial', description: 'Descreva um cuidado ou característica real do atendimento.' }])}><Plus size={16} aria-hidden="true" /> Adicionar diferencial</button>
      </EditorGroup>

      <EditorGroup title="Sobre" description="Conte a abordagem e o diferencial do atendimento.">
        <TextField label="Título da seção" value={project.content.aboutTitle} onChange={(value) => updateContent('aboutTitle', value)} multiline />
        <TextField label="Texto institucional" value={project.content.aboutText} onChange={(value) => updateContent('aboutText', value)} multiline />
      </EditorGroup>

      <EditorGroup title="Perguntas frequentes">
        {project.content.faqs.map((faq, index) => (
          <EditorRepeatable key={faq.id} title="Pergunta" index={index} total={project.content.faqs.length} onRemove={() => updateContent('faqs', project.content.faqs.filter((item) => item.id !== faq.id))} onMove={(direction) => updateContent('faqs', moveItem(project.content.faqs, index, index + direction))}>
            <TextField label="Pergunta" value={faq.question} onChange={(value) => updateFaq(faq.id, 'question', value)} />
            <TextField label="Resposta" value={faq.answer} onChange={(value) => updateFaq(faq.id, 'answer', value)} multiline />
          </EditorRepeatable>
        ))}
        <button className="editor-add-button" type="button" onClick={() => updateContent('faqs', [...project.content.faqs, { id: crypto.randomUUID(), question: 'Nova pergunta', answer: 'Escreva uma resposta clara e acolhedora.' }])}><Plus size={16} aria-hidden="true" /> Adicionar pergunta</button>
      </EditorGroup>

      <EditorGroup title="Contato" description={social ? 'Um site direto ao ponto, feito para conversar pelo WhatsApp ou Instagram.' : 'Escolha os canais que aparecem no seu site.'}>
        <div className="editor-field">
          <label htmlFor="contact-mode">Modo de contato</label>
          <select id="contact-mode" value={project.contactMode} onChange={(event) => onChange({ ...project, contactMode: event.target.value as SiteProject['contactMode'] })}>
            <option value="complete">Completo — telefone, e-mail e localização</option>
            <option value="social">Rápido — só WhatsApp e Instagram</option>
          </select>
          <small>{social ? 'Telefone, e-mail e endereço ficam ocultos, mesmo se já estiverem preenchidos.' : 'Ideal para clínicas e consultórios com vários canais de atendimento.'}</small>
        </div>
        <TextField label="WhatsApp" value={project.contact.whatsapp} onChange={(value) => updateContact('whatsapp', value)} type="tel" placeholder="(11) 99999-9999" help="O código do país 55 é adicionado automaticamente para números brasileiros." />
        {whatsappInvalid && <p className="form-note form-note--error" role="alert">Informe DDD e número, ou um número internacional com código do país.</p>}
        <TextField label="Mensagem inicial do WhatsApp" value={project.contact.whatsappMessage} onChange={(value) => updateContact('whatsappMessage', value)} multiline help="Aparece preenchida quando a pessoa inicia a conversa." />
        <TextField label="Instagram" value={project.contact.instagram} onChange={(value) => updateContact('instagram', value)} placeholder="@perfil ou link do perfil" help={social && !whatsapp && instagram ? 'Sem WhatsApp, o Instagram será o botão principal de contato.' : undefined} />
        {instagramInvalid && <p className="form-note form-note--error" role="alert">Informe um usuário como @perfil ou um link válido do Instagram.</p>}
        {!social && <TextField label="Telefone" value={project.contact.phone} onChange={(value) => updateContact('phone', value)} type="tel" placeholder="(11) 99999-9999" />}
        {phoneInvalid && <p className="form-note form-note--error" role="alert">Informe um telefone válido com DDD ou código do país.</p>}
        {!social && <TextField label="E-mail" value={project.contact.email} onChange={(value) => updateContact('email', value)} type="email" placeholder="contato@clinica.com.br" />}
        <TextField label={social ? 'Cidade ou região (opcional)' : 'Cidade e estado'} value={project.contact.city} onChange={(value) => updateContact('city', value)} />
        {!social && <TextField label="Endereço" value={project.contact.address} onChange={(value) => updateContact('address', value)} />}
      </EditorGroup>
    </>
  );
}
