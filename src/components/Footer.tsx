import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const groups = [
  {
    title: 'Studio',
    links: [
      { to: '/medical#modelos', label: 'Modelos de landing' },
      { to: '/medical#especialidades', label: 'Especialidades' },
      { to: '/#projetos', label: 'Meus projetos' },
    ],
  },
  {
    title: 'Começar',
    links: [
      { to: '/editor/novo', label: 'Criar um site' },
      { to: '/medical#como-funciona', label: 'Como funciona' },
      { to: '/sistemas/agenda-contratos', label: 'Agenda & Contratos' },
    ],
  },
  {
    title: 'Transparência',
    links: [
      { to: '/creditos', label: 'Créditos e licenças' },
      { to: '/privacidade', label: 'Privacidade' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo light />
          <p>Studios e sistemas digitais para profissionais apresentarem seu trabalho com clareza.</p>
          <Link className="text-link text-link--light" to="/editor/novo">Começar um site <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        {groups.map((group) => (
          <nav key={group.title} className="footer-nav" aria-label={group.title}>
            <h2>{group.title}</h2>
            {group.links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="container site-footer__bottom">
        <p>© {new Date().getFullYear()} Vistanology Studios.</p>
        <p>Projetos são salvos localmente neste navegador. Exporte o arquivo editável para manter uma cópia.</p>
      </div>
    </footer>
  );
}
