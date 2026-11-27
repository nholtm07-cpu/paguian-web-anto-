import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  Check,
  Download,
  Plus,
  X,
  XCircle,
} from 'lucide-react';
import type { BookingRecord } from '../../types';
import {
  computeMonthlyKpis,
  formatIsoDateShortEs,
  formatMonthYearEs,
  toIsoDate,
} from '../../utils/booking';
import { StatusBadge } from './StatusBadge';

interface DashboardOverviewProps {
  bookings: BookingRecord[];
  onConfirmBooking: (booking: BookingRecord) => void;
  onRequestCancelBooking: (booking: BookingRecord) => void;
  onOpenManualBooking: () => void;
  onExportCsv: () => void;
  onOpenDetail: (booking: BookingRecord) => void;
}

export function DashboardOverview({
  bookings,
  onConfirmBooking,
  onRequestCancelBooking,
  onOpenManualBooking,
  onExportCsv,
  onOpenDetail,
}: DashboardOverviewProps) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayIso = toIsoDate(now);

  const kpis = computeMonthlyKpis(bookings, currentYear, currentMonth);

  // Next 5 chronological active bookings (today onwards, or fallback to latest non-cancelled if month ended)
  const upcoming = [...bookings]
    .filter((b) => b.status !== 'Cancelada' && b.status !== 'Completada' && b.isoDate >= todayIso)
    .sort((a, b) => {
      const cmp = a.isoDate.localeCompare(b.isoDate);
      return cmp !== 0 ? cmp : a.startTime.localeCompare(b.startTime);
    })
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#7545CF]">
            Métricas de {formatMonthYearEs(currentYear, currentMonth)}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight">
            Resumen general
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenManualBooking}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-4 py-2.5 whitespace-nowrap shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Nueva reserva manual
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#F4F0FF] text-[#132653] border border-[#132653]/20 text-sm font-bold px-4 py-2.5 whitespace-nowrap transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#7545CF]" aria-hidden="true" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div
        aria-label="Indicadores del mes actual"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-2xl p-5 border border-[#132653]/12">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-[#132653]/75">
              Total de citas del mes
            </span>
            <span className="w-9 h-9 rounded-xl bg-[#F4F0FF] text-[#7545CF] flex items-center justify-center">
              <CalendarDays className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p
            data-testid="kpi-total"
            className="text-3xl font-extrabold text-[#132653] tabular-nums"
          >
            {kpis.total}
          </p>
          <p className="text-xs text-[#132653]/65 mt-1">
            Incluye todos los estados del mes
          </p>
        </div>

        <div className="bg-[#FFCA43]/22 rounded-2xl p-5 border border-[#FFCA43]/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-[#132653]">
              Pendientes por confirmar
            </span>
            <span className="w-9 h-9 rounded-xl bg-[#FFCA43] text-[#132653] flex items-center justify-center">
              <CalendarClock className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p
            data-testid="kpi-pending"
            className="text-3xl font-extrabold text-[#132653] tabular-nums"
          >
            {kpis.pending}
          </p>
          <p className="text-xs font-semibold text-[#132653]/80 mt-1">
            Requieren confirmación de horario
          </p>
        </div>

        <div className="bg-[#E6F5FC] rounded-2xl p-5 border border-[#159DD8]/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-[#0B6E99]">
              Confirmadas
            </span>
            <span className="w-9 h-9 rounded-xl bg-[#159DD8] text-white flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p
            data-testid="kpi-confirmed"
            className="text-3xl font-extrabold text-[#132653] tabular-nums"
          >
            {kpis.confirmed}
          </p>
          <p className="text-xs font-semibold text-[#0B6E99] mt-1">
            {kpis.completed > 0
              ? `+ ${kpis.completed} completadas`
              : 'Agendadas para sesión Google Meet'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#132653]/12">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-[#132653]/75">
              Canceladas
            </span>
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <XCircle className="w-5 h-5" aria-hidden="true" />
            </span>
          </div>
          <p
            data-testid="kpi-cancelled"
            className="text-3xl font-extrabold text-[#132653] tabular-nums"
          >
            {kpis.cancelled}
          </p>
          <p className="text-xs text-[#132653]/65 mt-1">
            Cupos liberados automáticamente
          </p>
        </div>
      </div>

      {/* Upcoming 5 Appointments */}
      <section
        aria-labelledby="proximas-citas-titulo"
        className="bg-white rounded-2xl border border-[#132653]/12 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#132653]/10 flex items-center justify-between gap-4">
          <div>
            <h3
              id="proximas-citas-titulo"
              className="text-lg font-extrabold text-[#132653]"
            >
              Próximas citas
            </h3>
            <p className="text-xs sm:text-sm text-[#132653]/70">
              Las próximas 5 orientaciones ordenadas cronológicamente con acciones rápidas.
            </p>
          </div>
          <span className="text-xs font-bold text-[#7545CF] tabular-nums">
            {upcoming.length} programadas
          </span>
        </div>

        {upcoming.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-base font-extrabold text-[#132653]">
              {bookings.length === 0
                ? 'Aún no hay reservas registradas'
                : 'No hay citas próximas pendientes o confirmadas'}
            </p>
            <p className="text-sm text-[#132653]/75 max-w-md mx-auto">
              {bookings.length === 0
                ? 'Cuando alguien agende una orientación desde la página pública o registres una cita manual, aparecerá aquí automáticamente.'
                : 'Todas las reservas registradas ya fueron completadas o canceladas.'}
            </p>
            <button
              type="button"
              onClick={onOpenManualBooking}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-4 py-2.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Registrar reserva manual
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#132653]/10">
            {upcoming.map((item) => (
              <li
                key={item.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-[#F4F0FF]/35 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 min-w-0">
                  <div className="shrink-0 bg-[#F4F0FF] rounded-xl px-3.5 py-2 text-center min-w-[116px]">
                    <p className="text-xs font-bold text-[#7545CF]">
                      {formatIsoDateShortEs(item.isoDate)}
                    </p>
                    <p className="text-sm font-extrabold text-[#132653] tabular-nums">
                      {item.startTime} – {item.endTime}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="text-base font-extrabold text-[#132653] hover:text-[#7545CF] transition-colors text-left cursor-pointer"
                      >
                        {item.fullName}
                      </button>
                      <StatusBadge status={item.status} compact />
                    </div>
                    <p className="text-sm text-[#132653]/75 mt-0.5">
                      {item.topic} · {item.profile} ·{' '}
                      <span className="tabular-nums">{item.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.status === 'Pendiente' && (
                    <button
                      type="button"
                      onClick={() => onConfirmBooking(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-xs font-bold px-3.5 py-2 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Confirmar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRequestCancelBooking(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-3.5 py-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Cancelar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
