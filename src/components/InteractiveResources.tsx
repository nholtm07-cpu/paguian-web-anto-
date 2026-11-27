import { useState, type KeyboardEvent } from 'react';
import {
  Backpack,
  CheckCircle2,
  ClipboardList,
  FileText,
  Hand,
  Home,
  Minus,
  Package,
  PenTool,
  Plus,
  RotateCcw,
  Shapes,
} from 'lucide-react';
import { HOME_GUIDELINES, ROUTINE_STEPS } from '../data/content';
import type { RoutineStep } from '../types';
import {
  clampCountingNumber,
  describeQuantityEs,
  getRoutineProgress,
  MAX_COUNT,
  MIN_COUNT,
  toggleRoutineStep,
} from '../utils/resources';

type ResourceTabId = 'rutina' | 'conteo' | 'hogar';

const TABS: { id: ResourceTabId; shortTitle: string; label: string }[] = [
  {
    id: 'rutina',
    shortTitle: 'Recurso 1',
    label: 'Mi rutina de aprendizaje',
  },
  {
    id: 'conteo',
    shortTitle: 'Recurso 2',
    label: 'Aprendamos con objetos',
  },
  {
    id: 'hogar',
    shortTitle: 'Recurso 3',
    label: 'Orientaciones en casa',
  },
];

const TOKEN_COLORS = [
  { bg: '#7545CF', border: '#5A2EB0', label: 'Ficha violeta' },
  { bg: '#159DD8', border: '#0B6E99', label: 'Ficha celeste' },
  { bg: '#FFCA43', border: '#D49B0E', label: 'Ficha amarilla' },
  { bg: '#132653', border: '#0A1736', label: 'Ficha azul' },
  { bg: '#7545CF', border: '#5A2EB0', label: 'Ficha violeta' },
];

function RoutinePictogram({
  iconType,
  completed,
}: {
  iconType: RoutineStep['iconType'];
  completed: boolean;
}) {
  const iconClass = `w-6 h-6 ${completed ? 'text-white' : 'text-[#132653]'}`;
  switch (iconType) {
    case 'backpack':
      return <Backpack className={iconClass} aria-hidden="true" />;
    case 'sheet':
      return <FileText className={iconClass} aria-hidden="true" />;
    case 'writing':
      return <PenTool className={iconClass} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className={iconClass} aria-hidden="true" />;
    case 'box':
      return <Package className={iconClass} aria-hidden="true" />;
  }
}

export function InteractiveResources() {
  const [activeTab, setActiveTab] = useState<ResourceTabId>('rutina');
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [selectedCount, setSelectedCount] = useState<number>(4);

  const progress = getRoutineProgress(completedSteps, ROUTINE_STEPS.length);
  const quantity = describeQuantityEs(selectedCount);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  const handleToggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => toggleRoutineStep(prev, stepNumber));
  };

  const handleResetRoutine = () => {
    setCompletedSteps([]);
  };

  const handleSelectCount = (nextVal: number) => {
    setSelectedCount(clampCountingNumber(nextVal));
  };

  return (
    <section
      aria-labelledby="titulo-recursos-muestra"
      className="bg-[#F4F0FF] rounded-3xl p-6 sm:p-10 border border-[#7545CF]/15 scroll-mt-24"
    >
      <div className="max-w-3xl mb-8">
        <p className="text-sm font-bold text-[#7545CF] mb-2">
          Ejemplos interactivos para explorar
        </p>
        <h2
          id="titulo-recursos-muestra"
          className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
        >
          Recursos de muestra
        </h2>
        <p className="mt-3 text-base text-[#132653]/85 leading-relaxed">
          Explora tres propuestas prácticas pensadas para apoyar la organización, el conteo con material concreto y el acompañamiento cotidiano. Son actividades de apoyo educativo, no instrumentos de evaluación diagnóstica.
        </p>
      </div>

      {/* Accessible Tab Navigation */}
      <div
        role="tablist"
        aria-label="Recursos educativos de muestra"
        className="flex flex-wrap gap-2 p-1.5 bg-white rounded-2xl border border-[#132653]/10 mb-8"
      >
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`flex-1 min-w-[180px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm sm:text-base font-bold transition-colors whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-[#7545CF] text-white shadow-xs'
                  : 'text-[#132653] hover:bg-[#F4F0FF]'
              }`}
            >
              {tab.id === 'rutina' && <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />}
              {tab.id === 'conteo' && <Shapes className="w-4 h-4 shrink-0" aria-hidden="true" />}
              {tab.id === 'hogar' && <Home className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB PANEL 1: Mi rutina de aprendizaje */}
      {activeTab === 'rutina' && (
        <div
          id="panel-rutina"
          role="tabpanel"
          aria-labelledby="tab-rutina"
          className="bg-white rounded-2xl p-6 sm:p-8 border border-[#132653]/10 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#132653]/10">
            <div>
              <p className="text-sm font-bold text-[#7545CF]">Recurso 1</p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#132653] mt-0.5">
                Mi rutina de aprendizaje
              </h3>
              <p className="text-sm sm:text-base text-[#132653]/80 mt-1">
                Objetivo: apoyar la organización y anticipación de las actividades. Marca cada paso al completarlo.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetRoutine}
              className="inline-flex items-center justify-center gap-2 self-start sm:self-center rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-4 py-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#7545CF]" aria-hidden="true" />
              Reiniciar rutina
            </button>
          </div>

          {/* Live progress bar */}
          <div className="mt-6 mb-6" aria-live="polite">
            <div className="flex items-center justify-between text-sm font-bold text-[#132653] mb-2">
              <span>Progreso de la secuencia</span>
              <span className="tabular-nums text-[#7545CF]">
                {progress.completedCount} de {progress.totalSteps} pasos completados ({progress.percentage}%)
              </span>
            </div>
            <div
              className="w-full h-3 rounded-full bg-[#F4F0FF] overflow-hidden"
              role="progressbar"
              aria-valuenow={progress.completedCount}
              aria-valuemin={0}
              aria-valuemax={progress.totalSteps}
              aria-label="Pasos completados de la rutina de aprendizaje"
            >
              <div
                className="h-full rounded-full bg-[#7545CF] transition-all duration-200"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          {/* 5 Interactive Checklist Steps */}
          <ol className="space-y-3">
            {ROUTINE_STEPS.map((item) => {
              const isChecked = completedSteps.includes(item.step);
              return (
                <li key={item.step}>
                  <button
                    type="button"
                    onClick={() => handleToggleStep(item.step)}
                    aria-pressed={isChecked}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      isChecked
                        ? 'bg-[#F4F0FF] border-[#7545CF] text-[#132653]'
                        : 'bg-white border-[#132653]/12 hover:border-[#7545CF]/50 hover:bg-[#F4F0FF]/40 text-[#132653]'
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-[#7545CF] text-white'
                          : 'bg-[#F4F0FF] text-[#132653]'
                      }`}
                    >
                      <RoutinePictogram iconType={item.iconType} completed={isChecked} />
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-extrabold text-[#7545CF] tabular-nums">
                          Paso {item.step}.
                        </span>
                        <span
                          className={`text-base sm:text-lg font-bold ${
                            isChecked ? 'line-through text-[#132653]/70' : 'text-[#132653]'
                          }`}
                        >
                          {item.activity}
                        </span>
                      </div>
                      <p className="text-sm text-[#132653]/75 mt-0.5">
                        Apoyo visual sugerido: {item.visualSupport}
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isChecked ? 'text-[#7545CF]' : 'text-[#132653]/60'
                        }`}
                      >
                        {isChecked ? 'Completado' : 'Pendiente'}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-colors ${
                          isChecked
                            ? 'bg-[#7545CF] border-[#7545CF] text-white'
                            : 'border-[#132653]/30 bg-white'
                        }`}
                      >
                        {isChecked && <CheckCircle2 className="w-4 h-4" />}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {progress.isComplete && (
            <div
              role="status"
              className="mt-6 rounded-2xl bg-[#FFCA43]/25 border border-[#FFCA43] p-4 flex items-center gap-3 text-[#132653]"
            >
              <CheckCircle2 className="w-6 h-6 text-[#132653] shrink-0" aria-hidden="true" />
              <p className="text-sm sm:text-base font-bold">
                ¡Rutina completada! Has marcado los 5 pasos de la secuencia. Puedes reiniciar para practicar nuevamente o adaptar los pasos según cada estudiante.
              </p>
            </div>
          )}

          <p className="mt-5 text-sm text-[#132653]/75">
            Nota pedagógica: se puede reducir o ampliar la secuencia según las necesidades de apoyo y autonomía del estudiante.
          </p>
        </div>
      )}

      {/* TAB PANEL 2: Aprendamos con objetos */}
      {activeTab === 'conteo' && (
        <div
          id="panel-conteo"
          role="tabpanel"
          aria-labelledby="tab-conteo"
          className="bg-white rounded-2xl p-6 sm:p-8 border border-[#132653]/10 shadow-xs"
        >
          <div className="pb-6 border-b border-[#132653]/10">
            <p className="text-sm font-bold text-[#0B6E99]">Recurso 2</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#132653] mt-0.5">
              Aprendamos con objetos
            </h3>
            <p className="text-sm sm:text-base text-[#132653]/80 mt-1">
              Objetivo: practicar el conteo y la asociación entre cantidad y número del 1 al 10 con apoyos visuales concretos.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 items-start">
            {/* Left / Top Interactive Stage: 10-Frame Visual Counter */}
            <div className="lg:col-span-7 bg-[#F4F0FF]/60 rounded-2xl p-5 sm:p-6 border border-[#7545CF]/15">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div aria-live="polite" className="flex items-baseline gap-3">
                  <span
                    data-testid="counting-number-display"
                    className="text-4xl sm:text-5xl font-extrabold text-[#7545CF] tabular-nums"
                  >
                    {quantity.value}
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-[#132653]">
                      {quantity.word}
                    </p>
                    <p className="text-sm font-semibold text-[#132653]/75">
                      {quantity.objectsLabel} en el tablero
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectCount(selectedCount - 1)}
                    disabled={selectedCount <= MIN_COUNT}
                    aria-label="Disminuir cantidad en uno"
                    className="w-11 h-11 rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#132653] transition-colors cursor-pointer"
                  >
                    <Minus className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCount(selectedCount + 1)}
                    disabled={selectedCount >= MAX_COUNT}
                    aria-label="Aumentar cantidad en uno"
                    className="w-11 h-11 rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#132653] transition-colors cursor-pointer"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 10-Frame Grid (2 rows x 5 cells) */}
              <div
                data-testid="counting-tokens-grid"
                aria-label={`Tablero visual con ${quantity.objectsLabel} de 10 espacios`}
                className="grid grid-cols-5 gap-2.5 sm:gap-3 bg-white p-4 rounded-2xl border border-[#132653]/12"
              >
                {Array.from({ length: 10 }, (_, idx) => {
                  const slotNumber = idx + 1;
                  const isFilled = slotNumber <= selectedCount;
                  const palette = TOKEN_COLORS[idx % TOKEN_COLORS.length];
                  return (
                    <div
                      key={slotNumber}
                      data-filled={isFilled ? 'true' : 'false'}
                      className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-150 ${
                        isFilled
                          ? 'border-[#132653]/15 bg-[#F4F0FF]/50'
                          : 'border-dashed border-[#132653]/15 bg-slate-50/60'
                      }`}
                    >
                      {isFilled ? (
                        <span
                          className="w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-sm sm:text-base font-extrabold shadow-xs tabular-nums"
                          style={{
                            backgroundColor: palette.bg,
                            color: palette.bg === '#FFCA43' ? '#132653' : '#FFFFFF',
                            border: `2px solid ${palette.border}`,
                          }}
                        >
                          {slotNumber}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-[#132653]/35 tabular-nums">
                          {slotNumber}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Number Selector 1–10 */}
              <div className="mt-5">
                <p className="text-sm font-bold text-[#132653] mb-2.5">
                  Selecciona una tarjeta numérica del 1 al 10:
                </p>
                <div
                  role="group"
                  aria-label="Tarjetas numéricas del 1 al 10"
                  className="grid grid-cols-5 sm:grid-cols-10 gap-2"
                >
                  {Array.from({ length: 10 }, (_, idx) => {
                    const num = idx + 1;
                    const isActive = selectedCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleSelectCount(num)}
                        aria-pressed={isActive}
                        aria-label={`Seleccionar número ${num}`}
                        className={`h-11 rounded-xl font-extrabold text-base tabular-nums transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#7545CF] text-white shadow-xs'
                            : 'bg-white border border-[#132653]/15 text-[#132653] hover:bg-[#FFCA43]/30'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Control & Usage Guide */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-[#F4F0FF]/50 border border-[#132653]/10 p-5">
                <h4 className="text-base font-extrabold text-[#132653] mb-2">
                  Materiales sugeridos para casa o aula
                </h4>
                <p className="text-sm sm:text-base text-[#132653]/85 leading-relaxed">
                  Diez tapas grandes o bloques adecuados a la edad, tarjetas con números del 1 al 10 y recipientes para agrupar.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#132653]/12 p-5">
                <h4 className="text-base font-extrabold text-[#132653] mb-2">
                  Guía de uso paso a paso
                </h4>
                <p className="text-sm sm:text-base text-[#132653]/85 leading-relaxed">
                  Mostrar una tarjeta numérica, invitar al estudiante a seleccionar la cantidad correspondiente, contar los objetos uno a uno y verificar juntos. Permitir respuestas orales, por señalamiento o manipulación directa, usando siempre materiales seguros y supervisión cuando corresponda.
                </p>
              </div>

              <div className="flex items-start gap-3 text-sm text-[#132653]/80 bg-[#FFCA43]/20 border border-[#FFCA43]/60 rounded-2xl p-4">
                <Hand className="w-5 h-5 text-[#132653] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  El tablero de dos filas de cinco espacios ayuda a visualizar cantidades con claridad sin sobrecargar la vista.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB PANEL 3: Orientaciones para acompañar el aprendizaje en casa */}
      {activeTab === 'hogar' && (
        <div
          id="panel-hogar"
          role="tabpanel"
          aria-labelledby="tab-hogar"
          className="bg-white rounded-2xl p-6 sm:p-8 border border-[#132653]/10 shadow-xs"
        >
          <div className="pb-6 border-b border-[#132653]/10">
            <p className="text-sm font-bold text-[#7545CF]">Recurso 3</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#132653] mt-0.5">
              Orientaciones para acompañar el aprendizaje en casa
            </h3>
            <p className="text-sm sm:text-base text-[#132653]/80 mt-1">
              Cinco pautas prácticas y respetuosas para favorecer experiencias cotidianas accesibles junto a familias y cuidadores.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {HOME_GUIDELINES.map((guideline, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-4 p-5 rounded-2xl border border-[#132653]/10 bg-[#F4F0FF]/45 ${
                  idx === HOME_GUIDELINES.length - 1 ? 'md:col-span-2' : ''
                }`}
              >
                <span className="w-10 h-10 rounded-xl bg-[#7545CF] text-white font-extrabold text-sm tabular-nums flex items-center justify-center shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-base font-semibold text-[#132653] leading-relaxed pt-1">
                  {guideline}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
