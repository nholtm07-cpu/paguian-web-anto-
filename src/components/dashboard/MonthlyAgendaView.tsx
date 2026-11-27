import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Plus,
  X,
} from 'lucide-react';
import type { BookingRecord, ScheduleConfig } from '../../types';
import {
  CHILE_TIMEZONE_LABEL,
  formatIsoDateLongEs,
  formatMonthYearEs,
  generateTimeSlots,
  getMonthCalendarGrid,
  parseIsoDate,
  toIsoDate,
} from '../../utils/booking';
import { StatusBadge } from './StatusBadge';

interface MonthlyAgendaViewProps {
  bookings: BookingRecord[];
  scheduleConfig: ScheduleConfig;
  onConfirmBooking: (booking: BookingRecord) => void;
  onRequestCancelBooking: (booking: BookingRecord) => void;
  onCompleteBooking: (booking: BookingRecord) => void;
  onOpenDetail: (booking: BookingRecord) => void;
  onOpenManualBookingForSlot: (isoDate: string, startTime: string) => void;
}

const WEEKDAY_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function MonthlyAgendaView({
  bookings,
  scheduleConfig,
  onConfirmBooking,
  onRequestCancelBooking,
  onCompleteBooking,
  onOpenDetail,
  onOpenManualBookingForSlot,
}: MonthlyAgendaViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(() => {
    // Select the first day with a booking in current month if today has none, else today
    const currentMonthPrefix = `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, '0')}-`;
    const upcomingInMonth = bookings
      .filter((b) => b.isoDate.startsWith(currentMonthPrefix) && b.isoDate >= todayIso)
      .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
    return upcomingInMonth[0]?.isoDate ?? todayIso;
  });

  const calendarCells = useMemo(
    () => getMonthCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, BookingRecord[]>();
    for (const b of bookings) {
      const list = map.get(b.isoDate) ?? [];
      list.push(b);
      map.set(b.isoDate, list);
    }
    return map;
  }, [bookings]);

  const timeSlots = useMemo(
    () =>
      generateTimeSlots(
        scheduleConfig.startTime,
        scheduleConfig.endTime,
        scheduleConfig.slotDurationMinutes
      ),
    [scheduleConfig]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedIsoDate(todayIso);
  };

  const selectedDayDate = parseIsoDate(selectedIsoDate);
  const selectedDayIsActive = scheduleConfig.activeDays.includes(
    selectedDayDate.getDay()
  );
  const selectedDayIsBlocked = scheduleConfig.blockedDates.includes(selectedIsoDate);
  const selectedDayBookings = (bookingsByDate.get(selectedIsoDate) ?? []).sort(
    (a, b) => a.startTime.localeCompare(b.startTime)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#7545CF]">
            Calendario interactivo · {CHILE_TIMEZONE_LABEL}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight">
            Agenda mensual
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Mes anterior"
            className="inline-flex items-center gap-1 rounded-xl border border-[#132653]/18 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-3 py-2 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Mes anterior</span>
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-xl border border-[#7545CF]/30 bg-[#F4F0FF] hover:bg-[#7545CF] hover:text-white text-[#7545CF] text-sm font-bold px-3.5 py-2 transition-colors cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Mes siguiente"
            className="inline-flex items-center gap-1 rounded-xl border border-[#132653]/18 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-3 py-2 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">Mes siguiente</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Monthly Calendar Grid */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#132653]/12 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#132653]/10 flex flex-wrap items-center justify-between gap-3 bg-[#F4F0FF]/45">
            <h3 className="text-lg font-extrabold text-[#132653]">
              {formatMonthYearEs(viewYear, viewMonth)}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#132653]/80">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFCA43] border border-[#D49B0E]" />
                Pendiente
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#159DD8]" />
                Confirmada
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Cancelada
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[#132653]/10 bg-slate-50/70">
            {WEEKDAY_HEADERS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-extrabold text-[#132653]/75"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarCells.map((cell) => {
              const dayBookings = bookingsByDate.get(cell.isoDate) ?? [];
              const pendingCount = dayBookings.filter(
                (b) => b.status === 'Pendiente'
              ).length;
              const confirmedCount = dayBookings.filter(
                (b) => b.status === 'Confirmada' || b.status === 'Completada'
              ).length;
              const cancelledCount = dayBookings.filter(
                (b) => b.status === 'Cancelada'
              ).length;
              const isSelected = cell.isoDate === selectedIsoDate;
              const isToday = cell.isoDate === todayIso;
              const isBlocked = scheduleConfig.blockedDates.includes(cell.isoDate);

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => setSelectedIsoDate(cell.isoDate)}
                  aria-label={`${formatIsoDateLongEs(cell.isoDate)}, ${
                    dayBookings.length
                  } citas`}
                  aria-pressed={isSelected}
                  className={`min-h-[76px] sm:min-h-[86px] p-2 border-b border-r border-[#132653]/8 flex flex-col justify-between text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#7545CF]/12 ring-2 ring-inset ring-[#7545CF]'
                      : cell.inCurrentMonth
                      ? 'bg-white hover:bg-[#F4F0FF]/55'
                      : 'bg-slate-50/70 text-[#132653]/40 hover:bg-[#F4F0FF]/35'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs sm:text-sm font-extrabold tabular-nums w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? 'bg-[#7545CF] text-white'
                          : cell.inCurrentMonth
                          ? 'text-[#132653]'
                          : 'text-[#132653]/40'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {isBlocked && (
                      <span className="text-[10px] font-bold text-rose-700">
                        Bloq.
                      </span>
                    )}
                  </div>

                  {dayBookings.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {pendingCount > 0 && (
                        <span
                          title={`${pendingCount} pendiente(s)`}
                          className="inline-flex items-center gap-0.5 rounded bg-[#FFCA43]/40 px-1.5 py-0.5 text-[10px] font-extrabold text-[#132653] tabular-nums"
                        >
                          {pendingCount} P
                        </span>
                      )}
                      {confirmedCount > 0 && (
                        <span
                          title={`${confirmedCount} confirmada(s)`}
                          className="inline-flex items-center gap-0.5 rounded bg-[#E6F5FC] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0B6E99] tabular-nums"
                        >
                          {confirmedCount} C
                        </span>
                      )}
                      {cancelledCount > 0 && (
                        <span
                          title={`${cancelledCount} cancelada(s)`}
                          className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-700 tabular-nums"
                        >
                          {cancelledCount} X
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Day 15-Minute Slots Panel */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#132653]/12 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#132653]/10 bg-[#F4F0FF]/60">
            <p className="text-xs font-bold text-[#7545CF]">
              Detalle diario de bloques ({scheduleConfig.slotDurationMinutes} min)
            </p>
            <h3 className="text-lg font-extrabold text-[#132653] mt-0.5">
              {formatIsoDateLongEs(selectedIsoDate)}
            </h3>
            <p className="text-xs font-semibold text-[#132653]/75 mt-1">
              {selectedDayIsBlocked
                ? 'Fecha marcada como bloqueada en Configuración.'
                : selectedDayIsActive
                ? `Horario configurado: ${scheduleConfig.startTime} a ${scheduleConfig.endTime} hrs`
                : 'Día sin atención regular configurada (puedes agendar manualmente si lo necesitas).'}
            </p>
          </div>

          <div className="p-4 space-y-2.5 max-h-[600px] overflow-y-auto">
            {selectedDayBookings.length === 0 && (
              <div className="rounded-xl bg-[#F4F0FF]/70 border border-[#7545CF]/18 px-4 py-3 text-xs sm:text-sm text-[#132653]">
                <p className="font-extrabold">
                  {bookings.length === 0
                    ? 'Aún no hay reservas registradas'
                    : 'Sin reservas para esta fecha'}
                </p>
                <p className="text-[#132653]/75 mt-0.5">
                  Todos los bloques horarios están libres. Puedes agendar una cita manual desde cualquier bloque.
                </p>
              </div>
            )}
            {timeSlots.map((slot) => {
              const slotBookings = selectedDayBookings.filter(
                (b) => b.startTime === slot.start
              );
              const activeBooking = slotBookings.find(
                (b) => b.status !== 'Cancelada'
              );
              const cancelledBookings = slotBookings.filter(
                (b) => b.status === 'Cancelada'
              );

              return (
                <div
                  key={slot.id}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    activeBooking
                      ? 'bg-[#F4F0FF]/45 border-[#7545CF]/30'
                      : 'bg-white border-[#132653]/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#132653] tabular-nums">
                      <Clock className="w-4 h-4 text-[#7545CF]" aria-hidden="true" />
                      {slot.label}
                    </span>

                    {activeBooking ? (
                      <StatusBadge status={activeBooking.status} compact />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-700">
                          Libre
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenManualBookingForSlot(selectedIsoDate, slot.start)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F4F0FF] hover:bg-[#7545CF] hover:text-white text-[#7545CF] text-xs font-bold px-2.5 py-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          Agendar
                        </button>
                      </div>
                    )}
                  </div>

                  {activeBooking && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#132653]/10 space-y-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(activeBooking)}
                          className="text-sm font-extrabold text-[#132653] hover:text-[#7545CF] text-left cursor-pointer"
                        >
                          {activeBooking.fullName}
                        </button>
                        <p className="text-xs text-[#132653]/80 mt-0.5">
                          {activeBooking.topic} ·{' '}
                          <span className="tabular-nums">{activeBooking.phone}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeBooking.status === 'Pendiente' && (
                          <button
                            type="button"
                            onClick={() => onConfirmBooking(activeBooking)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#7545CF] hover:bg-[#6233B8] text-white text-xs font-bold px-2.5 py-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Confirmar
                          </button>
                        )}
                        {activeBooking.status === 'Confirmada' && (
                          <button
                            type="button"
                            onClick={() => onCompleteBooking(activeBooking)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-2.5 py-1.5 cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                            Marcar completada
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRequestCancelBooking(activeBooking)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-2.5 py-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}

                  {cancelledBookings.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-dashed border-rose-200 space-y-1">
                      {cancelledBookings.map((cb) => (
                        <p
                          key={cb.id}
                          className="text-xs text-rose-800 flex items-center justify-between gap-2"
                        >
                          <span>
                            Cancelada: <strong>{cb.fullName}</strong> (cupo liberado)
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenDetail(cb)}
                            className="underline font-bold cursor-pointer"
                          >
                            Ver
                          </button>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
