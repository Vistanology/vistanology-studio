import { Link } from 'react-router-dom';

type LogoProps = {
  compact?: boolean;
  light?: boolean;
};

export function Logo({ compact = false, light = false }: LogoProps) {
  return (
    <Link className={`logo${light ? ' logo--light' : ''}`} to="/" aria-label={compact ? 'Vistanology Studios — início' : undefined}>
      <svg className="logo__mark" viewBox="0 0 44 44" aria-hidden="true">
        <path d="M7 9h7l8 20 8-20h7L25 38h-6L7 9Z" fill="currentColor" />
        <path d="M22 21v12M16 27h12" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="logo__type">
          <strong>VISTANOLOGY</strong>
          <span>STUDIOS</span>
        </span>
      )}
    </Link>
  );
}
