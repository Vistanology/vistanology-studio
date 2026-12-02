import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { RouteEffects } from './components/RouteEffects';

const StudioHubPage = lazy(() => import('./pages/StudioHubPage').then((module) => ({ default: module.StudioHubPage })));
const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const BusinessStudioPage = lazy(() => import('./pages/BusinessStudioPage').then((module) => ({ default: module.BusinessStudioPage })));
const EditorPage = lazy(() => import('./pages/EditorPage').then((module) => ({ default: module.EditorPage })));
const PreviewPage = lazy(() => import('./pages/PreviewPage').then((module) => ({ default: module.PreviewPage })));
const CreditsPage = lazy(() => import('./pages/CreditsPage').then((module) => ({ default: module.CreditsPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((module) => ({ default: module.PrivacyPage })));
const CommercialPage = lazy(() => import('./pages/CommercialPage').then((module) => ({ default: module.CommercialPage })));
const BookingPage = lazy(() => import('./pages/BookingPage').then((module) => ({ default: module.BookingPage })));
const ContractAcceptancePage = lazy(() => import('./pages/ContractAcceptancePage').then((module) => ({ default: module.ContractAcceptancePage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));

function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span className="page-loader__mark">V</span>
      <span>Preparando o Studio…</span>
    </div>
  );
}

function Application() {
  const location = useLocation();
  const immersive = location.pathname.startsWith('/editor/')
    || location.pathname.startsWith('/preview/')
    || location.pathname.startsWith('/sistemas/')
    || location.pathname === '/agendar'
    || location.pathname.startsWith('/contrato/');

  return (
    <>
      <RouteEffects />
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      {!immersive && <Header />}
      <main id="conteudo" tabIndex={-1} className={immersive ? 'immersive-main' : undefined}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<StudioHubPage />} />
            <Route path="/medical" element={<HomePage />} />
            <Route path="/business" element={<BusinessStudioPage />} />
            <Route path="/editor/:projectId" element={<EditorPage />} />
            <Route path="/preview/:projectId" element={<PreviewPage />} />
            <Route path="/creditos" element={<CreditsPage />} />
            <Route path="/privacidade" element={<PrivacyPage />} />
            <Route path="/sistemas/agenda-contratos" element={<CommercialPage />} />
            <Route path="/sistemas/agenda-contratos/:view" element={<CommercialPage />} />
            <Route path="/agendar" element={<BookingPage />} />
            <Route path="/contrato/:id" element={<ContractAcceptancePage />} />
            <Route path="/demos" element={<Navigate to="/medical" replace />} />
            <Route path="/demos/:specialty" element={<Navigate to="/medical" replace />} />
            <Route path="/studio" element={<Navigate to="/medical" replace />} />
            <Route path="/sobre" element={<Navigate to="/" replace />} />
            <Route path="/metodologia" element={<Navigate to="/medical" replace />} />
            <Route path="/recursos" element={<Navigate to="/medical" replace />} />
            <Route path="/planos" element={<Navigate to="/medical" replace />} />
            <Route path="/contato" element={<Navigate to="/medical#contato-social" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!immersive && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Application />
    </BrowserRouter>
  );
}
