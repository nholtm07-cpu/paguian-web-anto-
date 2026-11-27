import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarOff,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { ScheduleConfig } from '../../types';
import {
  formatIsoDateLongEs,
  isValidGoogleCalendarUrl,
  WEEKDAY_NAMES_ES,
} from '../../utils/booking';

interface ScheduleSettingsViewProps {
  scheduleConfig: ScheduleConfig;
  onSaveConfig: (nextConfig: ScheduleConfig) => void;
}

// Display Mon..Sun order for Spanish Chile convention
const ORDERED_WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];

export function ScheduleSettingsView({
  scheduleConfig,
  onSaveConfig,
}: ScheduleSettingsViewProps) {
  const [draft, setDraft] = useState<ScheduleConfig>(scheduleConfig);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraft(scheduleConfig);
  }, [scheduleConfig]);

  const toggleDay = (dayNum: number) => {
    setDraft((prev) => {
      const exists = prev.activeDays.includes(dayNum);
      const nextDays = exists
        ? prev.activeDays.filter((d) => d !== dayNum)
        : [...prev.activeDays, dayNum].sort((a, b) => a - b);
      return { ...prev, activeDays: nextDays };
    });
    setFeedback(null);
  };

  const handleAddBlockedDate = () => {
    if (!newBlockedDate) return;
    if (draft.blockedDates.includes(newBlockedDate)) {
      setNewBlockedDate('');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
    }));
    setNewBlockedDate('');
    setFeedback(null);
  };

  const handleRemoveBlockedDate = (isoDate: string) => {
    setDraft((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== isoDate),
    }));
    setFeedback(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.activeDays.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Activa al menos un día de atención para mostrar disponibilidad en la página pública.',
      });
      return;
    }
    if (draft.endTime <= draft.startTime) {
      setFeedback({
        type: 'error',
        text: 'La hora de término debe ser posterior a la hora de inicio.',
      });
      return;
    }
    if (
      draft.googleCalendarUrl.trim() &&
      !isValidGoogleCalendarUrl(draft.googleCalendarUrl)
    ) {
      setFeedback({
        type: 'error',
        text: 'La URL de Google Calendar debe comenzar con https://calendar.google.com/...',
      });
      return;
    }

    onSaveConfig({
      ...draft,
      googleCalendarUrl: draft.googleCalendarUrl.trim(),
    });
    setFeedback({
      type: 'success',
      text: 'Configuración de agenda guardada y sincronizada con la página pública de Reservas.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-[#7545CF]">
          Personalización en tiempo real
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight">
          Configuración rápida de agenda
        </h2>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-2xl p-4 border text-sm font-bold flex items-start gap-2.5 ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Active weekdays & hours */}
        <section className="bg-white rounded-2xl p-6 border border-[#132653]/12 space-y-6">
          <div>
            <h3 className="text-lg font-extrabold text-[#132653]">
              Días y horario de atención
            </h3>
            <p className="text-sm text-[#132653]/75 mt-0.5">
              Los cambios se reflejan de inmediato en los bloques disponibles de la página pública Reservas.
            </p>
          </div>

          <div>
            <p className="text-sm font-bold text-[#132653] mb-2.5">
              Días habilitados (Lunes a Domingo)
            </p>
            <div
              role="group"
              aria-label="Activar o desactivar días de atención"
              className="flex flex-wrap gap-2"
            >
              {ORDERED_WEEKDAYS.map((dayNum) => {
                const isActive = draft.activeDays.includes(dayNum);
                const info = WEEKDAY_NAMES_ES[dayNum];
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => toggleDay(dayNum)}
                    aria-pressed={isActive}
                    className={`rounded-xl px-4 py-2.5 text-sm font-bold border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#7545CF] border-[#7545CF] text-white'
                        : 'bg-white border-[#132653]/18 text-[#132653] hover:bg-[#F4F0FF]'
                    }`}
                  >
                    {info.full}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="cfg-start"
                className="block text-sm font-bold text-[#132653] mb-1.5"
              >
                Hora de inicio
              </label>
              <input
                id="cfg-start"
                type="time"
                value={draft.startTime}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, startTime: e.target.value }))
                }
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm font-bold text-[#132653] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-end"
                className="block text-sm font-bold text-[#132653] mb-1.5"
              >
                Hora de término
              </label>
              <input
                id="cfg-end"
                type="time"
                value={draft.endTime}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, endTime: e.target.value }))
                }
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm font-bold text-[#132653] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-duration"
                className="block text-sm font-bold text-[#132653] mb-1.5"
              >
                Duración de bloque
              </label>
              <select
                id="cfg-duration"
                value={draft.slotDurationMinutes}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    slotDurationMinutes: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-[#132653]/20 bg-white px-3.5 py-2.5 text-sm font-bold text-[#132653]"
              >
                <option value={15}>15 minutos (recomendado)</option>
                <option value={20}>20 minutos</option>
                <option value={30}>30 minutos</option>
                <option value={45}>45 minutos</option>
                <option value={60}>60 minutos</option>
              </select>
            </div>
          </div>
        </section>

        {/* 2. Blocked Dates (Holidays) */}
        <section className="bg-white rounded-2xl p-6 border border-[#132653]/12 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFCA43]/30 text-[#132653] flex items-center justify-center shrink-0">
              <CalendarOff className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#132653]">
                Bloquear fechas específicas (feriados o pausas)
              </h3>
              <p className="text-sm text-[#132653]/75">
                Las fechas bloqueadas no se ofrecerán como días disponibles en el calendario público.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="cfg-block-date" className="sr-only">
              Seleccionar fecha para bloquear
            </label>
            <input
              id="cfg-block-date"
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              className="rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
            />
            <button
              type="button"
              onClick={handleAddBlockedDate}
              disabled={!newBlockedDate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#132653] hover:bg-[#132653]/90 disabled:opacity-40 text-white text-sm font-bold px-4 py-2.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Bloquear fecha
            </button>
          </div>

          {draft.blockedDates.length > 0 ? (
            <ul className="flex flex-wrap gap-2 pt-1">
              {draft.blockedDates.map((iso) => (
                <li
                  key={iso}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-900"
                >
                  <span>{formatIsoDateLongEs(iso)}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBlockedDate(iso)}
                    aria-label={`Desbloquear ${formatIsoDateLongEs(iso)}`}
                    className="text-rose-700 hover:text-rose-900 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#132653]/65">
              No hay fechas bloqueadas actualmente.
            </p>
          )}
        </section>

        {/* 3. Optional Google Calendar Embed URL */}
        <section className="bg-white rounded-2xl p-6 border border-[#132653]/12 space-y-3">
          <h3 className="text-lg font-extrabold text-[#132653]">
            Integración opcional con Google Calendar
          </h3>
          <p className="text-sm text-[#132653]/75">
            Si pegas aquí la URL de tu Agenda de citas de Google Calendar, la página pública mostrará el calendario embebido oficial en lugar del módulo sincronizado local. Déjalo vacío para mantener el agendamiento integrado con este Dashboard.
          </p>
          <div>
            <label
              htmlFor="cfg-gcal-url"
              className="block text-sm font-bold text-[#132653] mb-1.5"
            >
              URL de página de reservas de Google Calendar (opcional)
            </label>
            <input
              id="cfg-gcal-url"
              type="url"
              value={draft.googleCalendarUrl}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  googleCalendarUrl: e.target.value,
                }))
              }
              placeholder="https://calendar.google.com/calendar/appointments/schedules/..."
              className="w-full rounded-xl border border-[#132653]/20 px-4 py-2.5 text-sm text-[#132653]"
            />
          </div>
        </section>

        {/* Save Configuration */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-extrabold px-6 py-3 shadow-xs transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Guardar configuración
          </button>
        </div>
      </form>
    </div>
  );
}
