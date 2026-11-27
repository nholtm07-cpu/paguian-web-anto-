import {
  ArrowRight,
  Blocks,
  HeartHandshake,
  LayoutGrid,
  Tablet,
  Users,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { BRAND, GALLERY_ITEMS, HOME_FEATURES } from '../data/content';
import type { PageId, PlatformFeature } from '../types';

interface InicioPageProps {
  onNavigate: (page: PageId) => void;
}

function FeatureIcon({ iconName }: { iconName: PlatformFeature['iconName'] }) {
  const props = { className: 'w-6 h-6', 'aria-hidden': true as const };
  switch (iconName) {
    case 'blocks':
      return <Blocks {...props} />;
    case 'pictograms':
      return <LayoutGrid {...props} />;
    case 'digital':
      return <Tablet {...props} />;
    case 'families':
      return <Users {...props} />;
    case 'inclusion':
      return <HeartHandshake {...props} />;
  }
}

export function InicioPage({ onNavigate }: InicioPageProps) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. Portada / Hero (uncropped full-aspect cover + accessible HTML heading & slogan) */}
      <section aria-labelledby="hero-titulo" className="bg-[#F4F0FF]/70 border-b border-[#132653]/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16">
          <div className="rounded-3xl overflow-hidden bg-white shadow-sm border border-[#132653]/10">
            <img
              src={BRAND.coverImageSrc}
              alt={BRAND.coverImageAlt}
              className="w-full h-auto block object-contain"
              loading="eager"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="mt-8 sm:mt-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-sm font-bold text-[#7545CF] mb-2">
                Proyecto académico · Técnico en Educación Diferencial
              </p>
              <h1
                id="hero-titulo"
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#132653] tracking-tight leading-tight"
              >
                {BRAND.name}
              </h1>
              <p className="mt-3 text-lg sm:text-xl font-bold text-[#7545CF]">
                {BRAND.slogan}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('reservas')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-bold text-base px-6 py-3.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                Reserva una orientación
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('acerca')}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white hover:bg-[#F4F0FF] text-[#132653] border border-[#132653]/20 font-bold text-base px-6 py-3.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                Conoce nuestro proyecto
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Bienvenidos a Educación Digital */}
      <section
        aria-labelledby="bienvenidos-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <p className="text-sm font-bold text-[#0B6E99] mb-2">
              Nuestra propuesta educativa
            </p>
            <h2
              id="bienvenidos-titulo"
              className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
            >
              Bienvenidos a Educación Digital
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5 text-base sm:text-lg text-[#132653]/88 leading-relaxed max-w-3xl">
            <p>
              Somos una propuesta educativa que busca acercar recursos accesibles a familias y comunidades escolares. Creemos que cada estudiante puede participar y aprender cuando cuenta con materiales adecuados a sus características, intereses y necesidades de apoyo.
            </p>
            <p>
              Nuestra plataforma propone recursos visuales, actividades lúdicas y materiales digitales que pueden utilizarse en el hogar y en espacios educativos, favoreciendo experiencias de aprendizaje más accesibles y participativas.
            </p>
          </div>
        </div>
      </section>

      {/* 3. ¿Qué encontrarás en nuestra plataforma? (5 tarjetas) */}
      <section
        aria-labelledby="plataforma-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-bold text-[#7545CF] mb-2">
            Áreas de apoyo educativo
          </p>
          <h2
            id="plataforma-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
          >
            ¿Qué encontrarás en nuestra plataforma?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOME_FEATURES.map((feature, idx) => (
            <article
              key={feature.id}
              className={`bg-white rounded-2xl p-6 sm:p-7 border border-[#132653]/12 shadow-xs flex flex-col justify-between ${
                idx === 3 ? 'lg:col-span-1' : ''
              }`}
            >
              <div>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{
                    backgroundColor:
                      feature.accentColor === '#7545CF'
                        ? '#F4F0FF'
                        : feature.accentColor === '#159DD8'
                        ? '#E6F5FC'
                        : '#EDF1F8',
                    color:
                      feature.accentColor === '#159DD8'
                        ? '#0B6E99'
                        : feature.accentColor,
                  }}
                >
                  <FeatureIcon iconName={feature.iconName} />
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#132653] mb-2.5">
                  {feature.title}
                </h3>
                <p className="text-[15px] sm:text-base text-[#132653]/82 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </article>
          ))}

          {/* Balanced 6th guidance card linking directly to sample interactive resources */}
          <div className="bg-[#F4F0FF] rounded-2xl p-6 sm:p-7 border border-[#7545CF]/20 flex flex-col justify-between">
            <div>
              <p className="text-sm font-bold text-[#7545CF] mb-2">
                Recursos de muestra
              </p>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#132653] mb-2.5">
                Explora actividades interactivas
              </h3>
              <p className="text-[15px] sm:text-base text-[#132653]/82 leading-relaxed">
                Prueba nuestra rutina visual de 5 pasos, el tablero de conteo del 1 al 10 y las orientaciones para el hogar.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('acerca')}
                className="inline-flex items-center gap-2 text-sm font-extrabold text-[#7545CF] hover:text-[#6233B8] transition-colors cursor-pointer"
              >
                Ver recursos de muestra
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Galería destacada (3 bloques visuales) */}
      <section
        aria-labelledby="galeria-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-bold text-[#0B6E99] mb-2">
            Galería destacada
          </p>
          <h2
            id="galeria-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
          >
            Materiales pensados para aprender con apoyos claros
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {GALLERY_ITEMS.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl overflow-hidden border border-[#132653]/12 shadow-xs flex flex-col"
            >
              <ResilientImage
                src={item.imageSrc}
                alt={item.imageAlt}
                fallbackTitle={item.title}
                containerClassName="aspect-[4/3] w-full overflow-hidden bg-[#F4F0FF]"
                className="w-full h-full object-cover"
              />
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs sm:text-sm font-bold text-[#7545CF] mb-1">
                  {item.subtitle}
                </p>
                <h3 className="text-xl font-extrabold text-[#132653] mb-2">
                  {item.title}
                </h3>
                <p className="text-[15px] text-[#132653]/82 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Cierre ("Aprendamos juntos") */}
      <section
        aria-labelledby="cierre-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-[#F4F0FF] rounded-3xl p-8 sm:p-12 border border-[#7545CF]/20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <h2
              id="cierre-titulo"
              className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
            >
              Aprendamos juntos
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#132653]/88 leading-relaxed">
              Te invitamos a conocer nuestra propuesta y reservar una orientación para explorar recursos que puedan responder a tus necesidades educativas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('acerca')}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white hover:bg-[#132653] hover:text-white text-[#132653] border border-[#132653]/20 font-bold text-base px-6 py-3.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              Conoce nuestro proyecto
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reservas')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-bold text-base px-6 py-3.5 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              Reserva una orientación
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
