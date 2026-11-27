import {
  ArrowRight,
  BookOpenCheck,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { InteractiveResources } from '../components/InteractiveResources';
import { ResilientImage } from '../components/ResilientImage';
import {
  AUDIENCE_ITEMS,
  GALLERY_ITEMS,
  RESOURCE_TABLE_ROWS,
} from '../data/content';
import type { AudienceItem, PageId } from '../types';

interface AcercaPageProps {
  onNavigate: (page: PageId) => void;
}

function AudienceIcon({ iconName }: { iconName: AudienceItem['iconName'] }) {
  const props = { className: 'w-6 h-6', 'aria-hidden': true as const };
  switch (iconName) {
    case 'families':
      return <Users {...props} />;
    case 'technicians':
      return <HeartHandshake {...props} />;
    case 'teachers':
      return <BookOpenCheck {...props} />;
    case 'students':
      return <GraduationCap {...props} />;
  }
}

export function AcercaPage({ onNavigate }: AcercaPageProps) {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* 1. Encabezado */}
      <section className="bg-[#F4F0FF]/80 border-b border-[#132653]/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-sm font-bold text-[#7545CF] mb-2">
            Página educativa · Propuesta académica
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#132653] tracking-tight max-w-3xl">
            Acerca de Educación Digital
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#132653]/85 max-w-3xl leading-relaxed">
            Conoce el origen de nuestro emprendimiento académico, a quiénes acompañamos y prueba recursos educativos diseñados con foco en accesibilidad.
          </p>
        </div>
      </section>

      {/* 2 & 3. ¿Quiénes somos? y Nuestro propósito */}
      <section
        aria-label="Identidad y propósito del proyecto"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-white rounded-3xl p-7 sm:p-9 border border-[#132653]/12 shadow-xs flex flex-col justify-between">
            <div>
              <p className="text-sm font-bold text-[#7545CF] mb-2">
                Origen académico
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] mb-4">
                ¿Quiénes somos?
              </h2>
              <p className="text-base sm:text-lg text-[#132653]/85 leading-relaxed">
                Educación Digital nace como una propuesta de emprendimiento académico vinculada a la formación de Técnico en Educación Diferencial. Su finalidad es contribuir a la eliminación de barreras de acceso a las actividades educativas mediante materiales diversificados y orientaciones generales para su utilización.
              </p>
            </div>
          </article>

          <article className="bg-[#F4F0FF]/65 rounded-3xl p-7 sm:p-9 border border-[#7545CF]/18 flex flex-col justify-between">
            <div>
              <p className="text-sm font-bold text-[#0B6E99] mb-2">
                Enfoque pedagógico
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] mb-4">
                Nuestro propósito
              </h2>
              <p className="text-base sm:text-lg text-[#132653]/88 leading-relaxed">
                Facilitar recursos educativos accesibles y comprensibles que permitan acompañar el aprendizaje, fortalecer la autonomía y favorecer la participación de estudiantes en distintos contextos.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* 4. ¿A quiénes está dirigido? */}
      <section
        aria-labelledby="dirigido-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-bold text-[#7545CF] mb-2">
            Comunidad educativa
          </p>
          <h2
            id="dirigido-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
          >
            ¿A quiénes está dirigido?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AUDIENCE_ITEMS.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl p-6 border border-[#132653]/12 shadow-xs flex flex-col"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{
                  backgroundColor: idx % 2 === 0 ? '#F4F0FF' : '#E6F5FC',
                  color: idx % 2 === 0 ? '#7545CF' : '#0B6E99',
                }}
              >
                <AudienceIcon iconName={item.iconName} />
              </div>
              <h3 className="text-lg font-extrabold text-[#132653] mb-2">
                {item.title}
              </h3>
              <p className="text-[15px] text-[#132653]/82 leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Nuestros recursos (tabla responsiva + imágenes de apoyo) */}
      <section
        aria-labelledby="nuestros-recursos-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-[#0B6E99] mb-2">
            Catálogo de apoyos
          </p>
          <h2
            id="nuestros-recursos-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
          >
            Nuestros recursos
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-[#132653]/14 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#132653] text-white">
                  <th scope="col" className="py-4 px-6 text-sm font-bold">
                    Recurso
                  </th>
                  <th scope="col" className="py-4 px-6 text-sm font-bold">
                    Ejemplo de uso
                  </th>
                  <th scope="col" className="py-4 px-6 text-sm font-bold">
                    Beneficio esperado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132653]/10">
                {RESOURCE_TABLE_ROWS.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={idx % 2 === 1 ? 'bg-[#F4F0FF]/40' : 'bg-white'}
                  >
                    <th
                      scope="row"
                      className="py-4 px-6 text-[15px] font-extrabold text-[#132653] whitespace-nowrap"
                    >
                      {row.recurso}
                    </th>
                    <td className="py-4 px-6 text-[15px] text-[#132653]/85">
                      {row.ejemploUso}
                    </td>
                    <td className="py-4 px-6 text-[15px] text-[#132653]/85">
                      {row.beneficioEsperado}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Supporting images for agenda visual, material concreto, and fichas educativas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[GALLERY_ITEMS[1], GALLERY_ITEMS[0], GALLERY_ITEMS[2]].map((imgItem, idx) => {
            const captions = [
              'Agenda visual con secuencia removible de actividades',
              'Material concreto y manipulativo para conteo y clasificación',
              'Fichas educativas y actividades visuales digitales',
            ];
            return (
              <figure
                key={imgItem.id}
                className="bg-white rounded-2xl overflow-hidden border border-[#132653]/12 shadow-xs"
              >
                <ResilientImage
                  src={imgItem.imageSrc}
                  alt={imgItem.imageAlt}
                  fallbackTitle={imgItem.title}
                  containerClassName="aspect-[4/3] w-full overflow-hidden bg-[#F4F0FF]"
                  className="w-full h-full object-cover"
                />
                <figcaption className="p-4 text-sm font-bold text-[#132653]">
                  {captions[idx]}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* 6. Beneficios para nuestros usuarios y Nuestro compromiso */}
      <section
        aria-label="Beneficios y compromiso ético"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white rounded-3xl p-7 sm:p-9 border border-[#132653]/12 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-[#E6F5FC] text-[#0B6E99] flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#132653] mb-3">
              Beneficios para nuestros usuarios
            </h2>
            <p className="text-base text-[#132653]/85 leading-relaxed">
              Los recursos buscan facilitar la comprensión de instrucciones, ofrecer alternativas de participación, organizar rutinas y apoyar el trabajo colaborativo entre familias y comunidades educativas. Su elección debe considerar las características de cada estudiante y, cuando corresponda, las orientaciones del equipo profesional responsable.
            </p>
          </div>

          <div className="lg:col-span-6 bg-[#FFCA43]/18 rounded-3xl p-7 sm:p-9 border border-[#FFCA43]/80">
            <div className="w-11 h-11 rounded-xl bg-[#FFCA43] text-[#132653] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#132653] mb-3">
              Nuestro compromiso
            </h2>
            <p className="text-base font-semibold text-[#132653] leading-relaxed">
              Promovemos el respeto por la diversidad, el trato digno y la accesibilidad. La propuesta ofrece orientaciones generales sobre materiales educativos; no reemplaza evaluaciones, diagnósticos ni intervenciones de profesionales especialistas.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Sección interactiva: Recursos de muestra */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <InteractiveResources />
      </div>

      {/* 8. Botón final */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#132653] text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¿Quieres explorar qué materiales se adaptan mejor a tu contexto?
            </h2>
            <p className="mt-2 text-base text-white/85">
              Agenda una sesión breve de 15 minutos en línea para revisar ejemplos de rutinas, pictogramas y recursos didácticos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('reservas')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCA43] hover:bg-[#f5bc28] text-[#132653] font-extrabold text-base px-6 py-3.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reserva una orientación
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
