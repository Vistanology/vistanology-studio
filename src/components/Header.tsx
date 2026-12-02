import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Logo } from './Logo';

const navigation = [
  { to: '/', label: 'Studios' },
  { to: '/#areas', label: 'Áreas' },
  { to: '/medical#modelos', label: 'Modelos' },
  { to: '/medical#especialidades', label: 'Especialidades' },
  { to: '/sistemas/agenda-contratos', label: 'Sistemas' },
  { to: '/#projetos', label: 'Meus projetos' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const location = useLocation();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <Logo />
        <nav className="desktop-nav" aria-label="Navegação principal">
          {navigation.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
        </nav>
        <div className="site-header__actions">
          <Link className="button button--small button--nav" to="/editor/novo">Criar site <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <button className="menu-trigger" type="button" aria-label="Abrir menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}><Menu size={22} aria-hidden="true" /></button>
        </div>
      </div>

      <dialog ref={dialogRef} id="mobile-menu" className="mobile-menu" aria-labelledby="mobile-menu-title" onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <div className="mobile-menu__panel">
          <div className="mobile-menu__top"><Logo compact /><span id="mobile-menu-title" className="eyebrow">Navegação</span><button className="icon-button" type="button" aria-label="Fechar menu" onClick={() => setOpen(false)}><X size={22} aria-hidden="true" /></button></div>
          <nav className="mobile-menu__nav" aria-label="Navegação móvel">
            {navigation.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)}>{item.label}</Link>)}
            <Link to="/editor/novo" onClick={() => setOpen(false)}>Criar novo site</Link>
          </nav>
          <div className="mobile-menu__footer"><p>Seu universo de produtos digitais.</p><span>Escolha. Personalize. Exporte.</span></div>
        </div>
      </dialog>
    </header>
  );
}
