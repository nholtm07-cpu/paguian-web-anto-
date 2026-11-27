import { useMemo, useState } from 'react';
import {
  Check,
  FileText,
  Mail,
  MessageCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { BookingRecord, BookingStatus } from '../../types';
import {
  buildCancellationMessage,
  buildConfirmationMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatIsoDateShortEs,
  formatMonthYearEs,
} from '../../utils/booking';
import { StatusBadge } from './StatusBadge';

interface BookingsManagerViewProps {
  bookings: BookingRecord[];
  onConfirmBooking: (booking: BookingRecord) => void;
  onRequestCancelBooking: (booking: BookingRecord) => void;
  onOpenDetail: (booking: BookingRecord) => void;
  onOpenManualBooking: () => void;
}

const STATUS_FILTERS: ('Todas' | BookingStatus)[] = [
  'Todas',
  'Pendiente',
  'Confirmada',
  'Completada',
  'Cancelada',
];

export function BookingsManagerView({
  bookings,
  onConfirmBooking,
  onRequestCancelBooking,
  onOpenDetail,
  onOpenManualBooking,
}: BookingsManagerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todas' | BookingStatus>(
    'Todas'
  );
  const [monthFilter, setMonthFilter] = useState<string>('todos');

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const b of bookings) {
      set.add(b.isoDate.slice(0, 7)); // YYYY-MM
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...bookings]
      .filter((b) => {
        if (statusFilter !== 'Todas' && b.status !== statusFilter) {
          return false;
        }
        if (monthFilter !== 'todos' && !b.isoDate.startsWith(monthFilter)) {
          return false;
        }
        if (q) {
          const hay = `${b.fullName} ${b.email} ${b.phone} ${b.topic} ${b.profile}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = b.isoDate.localeCompare(a.isoDate);
        return cmp !== 0 ? cmp : b.startTime.localeCompare(a.startTime);
      });
  }, [bookings, searchQuery, statusFilter, monthFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#7545CF]">
            Control completo de solicitudes
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight">
            Gestión de reservas
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenManualBooking}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-4 py-2.5 whitespace-nowrap shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Nueva reserva manual
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#132653]/12 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <label htmlFor="buscar-reservas" className="sr-only">
              Buscar por nombre, correo o teléfono
            </label>
            <Search
              className="w-4 h-4 text-[#132653]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="buscar-reservas"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, correo o teléfono..."
              className="w-full rounded-xl border border-[#132653]/18 bg-white pl-10 pr-4 py-2.5 text-sm text-[#132653]"
            />
          </div>

          <div className="md:col-span-5">
            <label htmlFor="filtro-mes" className="sr-only">
              Filtrar por mes
            </label>
            <select
              id="filtro-mes"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full rounded-xl border border-[#132653]/18 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#132653]"
            >
              <option value="todos">Todos los meses</option>
              {availableMonths.map((ym) => {
                const [y, m] = ym.split('-').map(Number);
                return (
                  <option key={ym} value={ym}>
                    {formatMonthYearEs(y, m - 1)}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Status Segmented Filter */}
        <div
          role="group"
          aria-label="Filtrar reservas por estado"
          className="flex flex-wrap items-center gap-1.5"
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={active}
                className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#132653] text-white'
                    : 'bg-[#F4F0FF]/65 text-[#132653] hover:bg-[#F4F0FF]'
                }`}
              >
                {st}
              </button>
            );
          })}
          <span className="ml-auto text-xs font-bold text-[#132653]/70 tabular-nums">
            {filteredBookings.length}{' '}
            {filteredBookings.length === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="bg-white rounded-2xl border border-[#132653]/12 overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-base font-extrabold text-[#132653]">
              {bookings.length === 0
                ? 'Aún no hay reservas registradas'
                : 'No se encontraron reservas con estos filtros.'}
            </p>
            <p className="text-sm text-[#132653]/75 max-w-md mx-auto">
              {bookings.length === 0
                ? 'Las solicitudes enviadas desde la página pública de Reservas aparecerán aquí en tiempo real.'
                : 'Prueba limpiando la búsqueda o seleccionando otro estado.'}
            </p>
            {bookings.length === 0 && (
              <button
                type="button"
                onClick={onOpenManualBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-4 py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Nueva reserva manual
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="bg-[#132653] text-white text-xs font-bold">
                  <th scope="col" className="py-3.5 px-4">
                    Fecha y hora
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Persona
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Teléfono / Correo
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Perfil y tema
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Estado
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132653]/10 text-sm">
                {filteredBookings.map((item) => {
                  const message =
                    item.status === 'Cancelada'
                      ? buildCancellationMessage(item)
                      : buildConfirmationMessage(item);
                  const mailSubject =
                    item.status === 'Cancelada'
                      ? `Cancelación de orientación — Educación Digital (${item.isoDate})`
                      : `Confirmación de orientación — Educación Digital (${item.isoDate})`;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F4F0FF]/35 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <p className="font-extrabold text-[#132653]">
                          {formatIsoDateShortEs(item.isoDate)}
                        </p>
                        <p className="text-xs font-bold text-[#7545CF] tabular-nums">
                          {item.startTime} – {item.endTime}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-extrabold text-[#132653]">
                          {item.fullName}
                        </p>
                        <p className="text-xs text-[#132653]/65 font-mono">
                          {item.id}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-[#132653] tabular-nums whitespace-nowrap">
                          {item.phone}
                        </p>
                        <p className="text-xs text-[#132653]/75 break-all">
                          {item.email}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-bold text-[#132653]">{item.topic}</p>
                        <p className="text-xs text-[#132653]/75">{item.profile}</p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {item.status === 'Pendiente' && (
                            <button
                              type="button"
                              onClick={() => onConfirmBooking(item)}
                              aria-label={`Confirmar cita de ${item.fullName}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#7545CF] hover:bg-[#6233B8] text-white text-xs font-bold px-2.5 py-1.5 whitespace-nowrap cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Confirmar
                            </button>
                          )}

                          {item.status !== 'Cancelada' && (
                            <button
                              type="button"
                              onClick={() => onRequestCancelBooking(item)}
                              aria-label={`Cancelar cita de ${item.fullName}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold px-2.5 py-1.5 whitespace-nowrap cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                              Cancelar
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onOpenDetail(item)}
                            aria-label={`Ver detalle y editar notas de ${item.fullName}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F0FF] hover:bg-[#7545CF]/20 text-[#132653] text-xs font-bold px-2.5 py-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#7545CF]" aria-hidden="true" />
                            Detalle
                          </button>

                          <a
                            href={buildWhatsAppUrl(item.phone, message)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir WhatsApp para ${item.fullName}`}
                            title="Abrir WhatsApp con mensaje pre-redactado"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          </a>

                          <a
                            href={buildMailtoUrl(item.email, mailSubject, message)}
                            aria-label={`Enviar correo a ${item.fullName}`}
                            title="Enviar correo pre-redactado"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E6F5FC] hover:bg-[#159DD8]/25 text-[#0B6E99] border border-[#159DD8]/30"
                          >
                            <Mail className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
