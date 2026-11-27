import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { BookingProvider, useBooking } from './context/BookingContext';
import { AcercaPage } from './pages/AcercaPage';
import { DashboardPage } from './pages/DashboardPage';
import { InicioPage } from './pages/InicioPage';
import { ReservasPage } from './pages/ReservasPage';
import type { PageId } from './types';

function readPageFromHash(): PageId {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (
    hash === 'acerca' ||
    hash === 'reservas' ||
    hash === 'inicio' ||
    hash === 'gestion'
  ) {
    return hash;
  }
  return 'inicio';
}

const PAGE_TITLES: Record<PageId, string> = {
  inicio: 'Educación Digital | Plataforma de Recursos Educativos',
  acerca: 'Acerca de Educación Digital — Propuesta educativa y recursos de muestra',
  reservas: 'Reservas — Agenda tu orientación educativa | Educación Digital',
  gestion: 'Panel de Gestión — Administración de citas | Educación Digital',
};

function AppShell() {
  const { isAdminAuthenticated } = useBooking();
  const [activePage, setActivePage] = useState<PageId>(() => readPageFromHash());

  useEffect(() => {
    document.title = PAGE_TITLES[activePage];
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activePage]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(readPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  // Full workspace shell when authenticated inside Panel de Gestión
  if (activePage === 'gestion' && isAdminAuthenticated) {
    return <DashboardPage onNavigatePublic={handleNavigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#132653]">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main id="contenido-principal" className="flex-1 pt-16 scroll-mt-20" tabIndex={-1}>
        {activePage === 'inicio' && <InicioPage onNavigate={handleNavigate} />}
        {activePage === 'acerca' && <AcercaPage onNavigate={handleNavigate} />}
        {activePage === 'reservas' && <ReservasPage />}
        {activePage === 'gestion' && (
          <DashboardPage onNavigatePublic={handleNavigate} />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <AppShell />
    </BookingProvider>
  );
}
