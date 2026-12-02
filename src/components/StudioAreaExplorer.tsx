import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Baby, Brain, Briefcase, ClipboardCheck, Dumbbell,
  Flower2, Heart, HeartHandshake, Leaf, MessageCircle, Microscope, Moon,
  Sparkles, Stethoscope, Users, type LucideIcon,
} from 'lucide-react';
import {
  presetCategories, socialProfessionPresets, specialtyPresets,
  type PresetCategory, type SpecialtyPreset,
} from '../data/studio';

const areaIcons: Record<PresetCategory, LucideIcon> = {
  'clinica-geral': Stethoscope,
  'mulher-maternidade': HeartHandshake,
  'crianca-adolescente': Baby,
  'saude-mental': Brain,
  'movimento-reabilitacao': Dumbbell,
  'pele-beleza': Sparkles,
  'bem-estar': Leaf,
  'aprendizagem-comunicacao': MessageCircle,
  'cuidado-familiar': Users,
  'empresas-carreira': Briefcase,
  'diagnostico-exames': ClipboardCheck,
  'saude-sexual': Heart,
  sono: Moon,
  'medicina-integrativa': Flower2,
  'ciencia-pesquisa': Microscope,
};

const areas = presetCategories.map((category) => {
  const medical = specialtyPresets.filter((preset) => preset.category === category.id);
  const social = socialProfessionPresets.filter((preset) => preset.category === category.id);
  return { ...category, medical, social, total: medical.length + social.length };
});

function AreaSample({ preset, social }: { preset: SpecialtyPreset; social: boolean }) {
  return (
    <Link
      className="studio-area-sample"
      to={social
        ? `/editor/novo?template=minimal&profissao=${preset.id}&modo=social`
        : `/editor/novo?template=editorial&especialidade=${preset.id}`}
      style={{ '--area-accent': preset.theme.accent } as CSSProperties}
    >
      <img src={preset.photo} alt="" loading="lazy" />
      <span>
        <small>{social ? 'Contato social' : 'Site completo'}</small>
        <strong>{preset.name}</strong>
        <em>{preset.role}</em>
      </span>
      <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  );
}

export function StudioAreaExplorer() {
  const [selectedId, setSelectedId] = useState<PresetCategory>('clinica-geral');
  const selected = areas.find((area) => area.id === selectedId) ?? areas[0];
  const samples = [
    ...selected.medical.slice(0, 3).map((preset) => ({ preset, social: false })),
    ...selected.social.slice(0, 3).map((preset) => ({ preset, social: true })),
  ];

  return (
    <section className="section studio-areas" id="areas" aria-labelledby="studio-areas-title">
      <div className="container">
        <div className="section-topline">
          <div>
            <p className="eyebrow">Catálogo por área</p>
            <h2 id="studio-areas-title">Escolha a área.<br />A base já vem pronta.</h2>
            <p>Explore as quinze áreas de saúde e bem-estar do Studio. Veja exemplos fictícios, entre no catálogo filtrado ou crie um projeto direto daqui.</p>
          </div>
          <span className="studio-library__hint"><Sparkles size={17} aria-hidden="true" /> 15 áreas · 200 bases editáveis</span>
        </div>

        <div className="studio-areas__layout">
          <div className="studio-areas__selector">
            <div className="studio-areas__selector-heading">
              <span>01</span>
              <p>Selecione uma área</p>
            </div>
            <div className="studio-areas__options" role="group" aria-label="Escolher área de atuação">
              {areas.map((area) => {
                const Icon = areaIcons[area.id];
                return (
                  <button
                    className={`studio-area-option${area.id === selected.id ? ' is-active' : ''}`}
                    type="button"
                    aria-pressed={area.id === selected.id}
                    onClick={() => setSelectedId(area.id)}
                    key={area.id}
                  >
                    <span className="studio-area-option__icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
                    <span><strong>{area.label}</strong><small>{area.total} {area.total === 1 ? 'base' : 'bases'}</small></span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="studio-areas__preview" aria-live="polite">
            <header className="studio-areas__preview-header">
              <div>
                <p className="eyebrow">Área selecionada</p>
                <h3>{selected.label}</h3>
              </div>
              <span className="studio-areas__total"><strong>{selected.total}</strong><small>bases prontas</small></span>
            </header>

            <div className="studio-areas__breakdown">
              <span><Stethoscope size={16} aria-hidden="true" /> {selected.medical.length} {selected.medical.length === 1 ? 'especialidade' : 'especialidades'}</span>
              <span><MessageCircle size={16} aria-hidden="true" /> {selected.social.length} {selected.social.length === 1 ? 'profissão social' : 'profissões sociais'}</span>
            </div>

            <div className="studio-areas__samples">
              {samples.map(({ preset, social }) => <AreaSample preset={preset} social={social} key={preset.id} />)}
            </div>

            <footer className="studio-areas__actions">
              {selected.medical.length > 0 && (
                <Link className="button button--light" to={`/medical?area=${selected.id}#especialidades`}>
                  Ver especialidades <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              {selected.social.length > 0 && (
                <Link className="studio-areas__secondary-link" to={`/medical?area=${selected.id}#contato-social`}>
                  Ver profissões sociais <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              )}
            </footer>
            <p className="studio-areas__note">Os exemplos usam identidades fictícias. Todo o conteúdo, as cores e os contatos podem ser editados no editor.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
