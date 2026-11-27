import { Lock } from 'lucide-react';
import type { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#132653] text-white mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-white/15">
          <div className="space-y-2 max-w-2xl">
            <p className="text-base sm:text-lg font-bold tracking-tight text-white">
              Educación Digital | Recursos educativos para la inclusión | Proyecto académico de Técnico en Educación Diferencial.
            </p>
            <p className="text-sm text-white/80">
              Recursos que incluyen, aprendizajes que transforman.
            </p>
          </div>

          <nav aria-label="Navegación de pie de página" className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="text-sm font-semibold text-white/90 hover:text-[#FFCA43] transition-colors whitespace-nowrap cursor-pointer"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('acerca')}
              className="text-sm font-semibold text-white/90 hover:text-[#FFCA43] transition-colors whitespace-nowrap cursor-pointer"
            >
              Acerca de
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reservas')}
              className="text-sm font-semibold text-white/90 hover:text-[#FFCA43] transition-colors whitespace-nowrap cursor-pointer"
            >
              Reservas
            </button>
            <button
              type="button"
              onClick={() => onNavigate('gestion')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/75 hover:text-[#FFCA43] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Panel de Gestión
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-white/75">
          <p>Portada generada con inteligencia artificial para fines académicos.</p>
          <p>Propuesta educativa orientada a la accesibilidad y participación.</p>
        </div>
      </div>
    </footer>
  );
}
