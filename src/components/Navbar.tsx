import { useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import type { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string; isAdmin?: boolean }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'acerca', label: 'Acerca de' },
  { id: 'reservas', label: 'Reservas' },
  { id: 'gestion', label: 'Panel de Gestión', isAdmin: true },
];

function BrandEmblem() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Inclusive three-figure & open book geometric mark matching the cover identity */}
      <circle cx="11" cy="11" r="3" fill="#159DD8" />
      <circle cx="18" cy="8.5" r="3.2" fill="#FFCA43" />
      <circle cx="25" cy="11" r="3" fill="#7545CF" />
      <path
        d="M7 18.5C9.5 14.8 12.5 14.8 14.5 17.5"
        stroke="#159DD8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M14.5 17.5C16.2 13.5 19.8 13.5 21.5 17.5"
        stroke="#FFCA43"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M21.5 17.5C23.5 14.8 26.5 14.8 29 18.5"
        stroke="#7545CF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M5.5 24.5C10.5 21.8 14.8 22.3 18 25.5C21.2 22.3 25.5 21.8 30.5 24.5"
        stroke="#132653"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 28.5C11.2 26.4 15 26.8 18 29.4C21 26.8 24.8 26.4 29 28.5"
        stroke="#7545CF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#132653]/10">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#132653] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido principal
      </a>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('inicio')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg py-1 pr-2 hover:opacity-90 transition-opacity cursor-pointer"
          aria-label="Educación Digital, ir al inicio"
        >
          <BrandEmblem />
          <span className="font-bold text-lg sm:text-xl tracking-tight text-[#132653] font-[var(--font-display)]">
            Educación <span className="text-[#7545CF]">Digital</span>
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#7545CF]'
                    : item.isAdmin
                    ? 'text-[#132653]/65 hover:text-[#7545CF]'
                    : 'text-[#132653]/80 hover:text-[#132653]'
                }`}
              >
                {item.isAdmin && <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[3px] rounded-full bg-[#7545CF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('reservas')}
            className="hidden md:inline-flex items-center justify-center rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-5 py-2.5 whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer"
          >
            Reservar orientación
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="navegacion-movil"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#132653]/15 text-[#132653] hover:bg-[#F4F0FF] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="navegacion-movil"
          aria-label="Navegación móvil"
          className="md:hidden bg-white border-t border-[#132653]/10 px-4 py-4 shadow-lg"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-4 py-3 rounded-xl text-base font-bold transition-colors cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#F4F0FF] text-[#7545CF]'
                      : 'text-[#132653] hover:bg-[#F4F0FF]/60'
                  }`}
                >
                  {item.isAdmin && <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
