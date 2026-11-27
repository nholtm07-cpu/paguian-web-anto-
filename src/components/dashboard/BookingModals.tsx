import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  Mail,
  MessageCircle,
  Save,
  Video,
  X,
} from 'lucide-react';
import { useBooking } from '../../context/BookingContext';
import type {
  BookingRecord,
  BookingStatus,
  InterestTopic,
  PublicBookingFormErrors,
  VisitorProfile,
} from '../../types';
import {
  buildCancellationMessage,
  buildConfirmationMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatIsoDateLongEs,
  generateTimeSlots,
  getUpcomingAvailableDays,
  INTEREST_TOPICS,
  isSlotOccupied,
  validatePublicBookingForm,
  VISITOR_PROFILES,
} from '../../utils/booking';
import { StatusBadge } from './StatusBadge';

/* -------------------------------------------------------------------------- */
/* 1. Manual Booking Modal (Phone / WhatsApp reservations)                    */
/* -------------------------------------------------------------------------- */

interface ManualBookingModalProps {
  open: boolean;
  initialIsoDate?: string;
  initialStartTime?: string;
  onClose: () => void;
  onCreated: (booking: BookingRecord) => void;
}

export function ManualBookingModal({
  open,
  initialIsoDate,
  initialStartTime,
  onClose,
  onCreated,
}: ManualBookingModalProps) {
  const { bookings, scheduleConfig, createBooking } = useBooking();

  const availableDays = useMemo(
    () => getUpcomingAvailableDays(scheduleConfig, new Date(), 14),
    [scheduleConfig]
  );
  const slots = useMemo(
    () =>
      generateTimeSlots(
        scheduleConfig.startTime,
        scheduleConfig.endTime,
        scheduleConfig.slotDurationMinutes
      ),
    [scheduleConfig]
  );

  const [isoDate, setIsoDate] = useState(
    initialIsoDate || availableDays[0]?.isoDate || ''
  );
  const [slotId, setSlotId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [profile, setProfile] = useState<VisitorProfile | ''>('Familia/Cuidador');
  const [topic, setTopic] = useState<InterestTopic | ''>('Materiales didácticos');
  const [comment, setComment] = useState('');
  const [initialStatus, setInitialStatus] = useState<BookingStatus>('Confirmada');
  const [meetLink, setMeetLink] = useState('');
  const [errors, setErrors] = useState<PublicBookingFormErrors>({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!open) return;
    const targetDate = initialIsoDate || availableDays[0]?.isoDate || '';
    setIsoDate(targetDate);
    if (initialStartTime) {
      const matched = slots.find((s) => s.start === initialStartTime);
      setSlotId(matched?.id ?? '');
    } else {
      const firstFree = slots.find(
        (s) => !isSlotOccupied(bookings, targetDate, s.start)
      );
      setSlotId(firstFree?.id ?? '');
    }
    setErrors({});
    setServerError('');
  }, [open, initialIsoDate, initialStartTime, availableDays, slots, bookings]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedSlot = slots.find((s) => s.id === slotId) ?? null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validatePublicBookingForm(
      { fullName, email, phone, profile, topic, comment },
      isoDate || null,
      slotId || null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (!selectedSlot || !profile || !topic) return;

    const result = createBooking({
      isoDate,
      startTime: selectedSlot.start,
      endTime: selectedSlot.end,
      fullName,
      email,
      phone,
      profile,
      topic,
      comment,
      status: initialStatus,
      meetLink,
      source: 'manual',
    });

    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    setFullName('');
    setEmail('');
    setPhone('');
    setComment('');
    setMeetLink('');
    onCreated(result.booking);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#132653]/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-booking-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl border border-[#132653]/12 shadow-xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#132653]/10 bg-[#F4F0FF]/70">
          <div>
            <p className="text-xs font-bold text-[#7545CF]">Registro manual</p>
            <h2
              id="manual-booking-title"
              className="text-xl font-extrabold text-[#132653]"
            >
              Crear reserva manual (Teléfono / WhatsApp)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de reserva manual"
            className="w-10 h-10 rounded-xl bg-white border border-[#132653]/15 flex items-center justify-center text-[#132653] hover:bg-[#F4F0FF] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {serverError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="manual-date"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Fecha de la cita *
              </label>
              <input
                id="manual-date"
                type="date"
                value={isoDate}
                onChange={(e) => {
                  setIsoDate(e.target.value);
                  setServerError('');
                }}
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
              />
              {errors.date && (
                <p role="alert" className="text-xs font-bold text-rose-700 mt-1">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="manual-slot"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Bloque horario *
              </label>
              <select
                id="manual-slot"
                value={slotId}
                onChange={(e) => {
                  setSlotId(e.target.value);
                  setServerError('');
                }}
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653] bg-white"
              >
                <option value="">Selecciona un horario</option>
                {slots.map((slot) => {
                  const occupied = isSlotOccupied(bookings, isoDate, slot.start);
                  return (
                    <option key={slot.id} value={slot.id} disabled={occupied}>
                      {slot.label} {occupied ? '(Ocupado)' : '(Disponible)'}
                    </option>
                  );
                })}
              </select>
              {errors.slot && (
                <p role="alert" className="text-xs font-bold text-rose-700 mt-1">
                  {errors.slot}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="manual-name"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Nombre y apellido *
              </label>
              <input
                id="manual-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. María José Bravo"
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
              />
              {errors.fullName && (
                <p role="alert" className="text-xs font-bold text-rose-700 mt-1">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="manual-phone"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Teléfono / WhatsApp *
              </label>
              <input
                id="manual-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+56 9 8765 4321"
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
              />
              {errors.phone && (
                <p role="alert" className="text-xs font-bold text-rose-700 mt-1">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="manual-email"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Correo electrónico *
              </label>
              <input
                id="manual-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.cl"
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
              />
              {errors.email && (
                <p role="alert" className="text-xs font-bold text-rose-700 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="manual-status"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Estado inicial
              </label>
              <select
                id="manual-status"
                value={initialStatus}
                onChange={(e) =>
                  setInitialStatus(e.target.value as BookingStatus)
                }
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653] bg-white"
              >
                <option value="Confirmada">Confirmada</option>
                <option value="Pendiente">Pendiente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="manual-profile"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Perfil del visitante *
              </label>
              <select
                id="manual-profile"
                value={profile}
                onChange={(e) =>
                  setProfile(e.target.value as VisitorProfile | '')
                }
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653] bg-white"
              >
                {VISITOR_PROFILES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="manual-topic"
                className="block text-sm font-bold text-[#132653] mb-1"
              >
                Tema de interés *
              </label>
              <select
                id="manual-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as InterestTopic | '')}
                className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653] bg-white"
              >
                {INTEREST_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="manual-meet"
              className="block text-sm font-bold text-[#132653] mb-1"
            >
              Enlace Google Meet (opcional)
            </label>
            <input
              id="manual-meet"
              type="url"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              placeholder="https://meet.google.com/..."
              className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
            />
          </div>

          <div>
            <label
              htmlFor="manual-comment"
              className="block text-sm font-bold text-[#132653] mb-1"
            >
              Comentario breve (opcional, sin datos sensibles ni diagnósticos)
            </label>
            <textarea
              id="manual-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ej. Solicitó ejemplos de pictogramas para lectura."
              className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#132653]/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-4 py-2.5 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-extrabold px-5 py-2.5 cursor-pointer"
            >
              Guardar reserva
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Cancel Booking Modal (with optional reason + frees slot)                */
/* -------------------------------------------------------------------------- */

interface CancelBookingModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onConfirmCancel: (bookingId: string, reason: string) => void;
}

export function CancelBookingModal({
  booking,
  onClose,
  onConfirmCancel,
}: CancelBookingModalProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (booking) {
      setReason(booking.cancellationReason || '');
    }
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirmCancel(booking.id, reason);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#132653]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-booking-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl border border-[#132653]/12 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#132653]/10 bg-rose-50/70">
          <div>
            <p className="text-xs font-bold text-rose-700">
              Confirmar cancelación
            </p>
            <h2
              id="cancel-booking-title"
              className="text-lg font-extrabold text-[#132653]"
            >
              ¿Cancelar cita de {booking.fullName}?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de cancelación"
            className="w-9 h-9 rounded-xl bg-white border border-[#132653]/15 flex items-center justify-center text-[#132653] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-[#F4F0FF]/60 p-4 text-sm text-[#132653]">
            <p className="font-bold">
              {formatIsoDateLongEs(booking.isoDate)} · {booking.startTime} –{' '}
              {booking.endTime}
            </p>
            <p className="text-[#132653]/80 mt-1">
              Al cancelar, este bloque de horario se liberará automáticamente en la página pública de Reservas.
            </p>
          </div>

          <div>
            <label
              htmlFor="cancel-reason"
              className="block text-sm font-bold text-[#132653] mb-1.5"
            >
              Motivo de cancelación (opcional)
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ej. Reagendamiento solicitado por la participante."
              className="w-full rounded-xl border border-[#132653]/20 px-3.5 py-2.5 text-sm text-[#132653]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-4 py-2.5 cursor-pointer"
            >
              Mantener cita
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold px-5 py-2.5 cursor-pointer"
            >
              Sí, cancelar y liberar horario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Booking Detail & Internal Notes Modal                                   */
/* -------------------------------------------------------------------------- */

interface BookingDetailModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onSaveDetails: (
    bookingId: string,
    updates: { internalNotes: string; meetLink: string }
  ) => void;
}

export function BookingDetailModal({
  booking,
  onClose,
  onSaveDetails,
}: BookingDetailModalProps) {
  const [internalNotes, setInternalNotes] = useState('');
  const [meetLink, setMeetLink] = useState('');

  useEffect(() => {
    if (booking) {
      setInternalNotes(booking.internalNotes || '');
      setMeetLink(booking.meetLink || '');
    }
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const previewRecord: BookingRecord = {
    ...booking,
    internalNotes,
    meetLink,
  };

  const whatsappText =
    booking.status === 'Cancelada'
      ? buildCancellationMessage(previewRecord)
      : buildConfirmationMessage(previewRecord);

  const mailSubject =
    booking.status === 'Cancelada'
      ? `Aviso de cancelación — Orientación Educación Digital (${booking.isoDate})`
      : `Confirmación de orientación — Educación Digital (${booking.isoDate})`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveDetails(booking.id, { internalNotes, meetLink });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#132653]/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-booking-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl border border-[#132653]/12 shadow-xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#132653]/10 bg-[#F4F0FF]/70">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-[#7545CF]">
                {booking.id}
              </span>
              <StatusBadge status={booking.status} compact />
            </div>
            <h2
              id="detail-booking-title"
              className="text-xl font-extrabold text-[#132653]"
            >
              {booking.fullName}
            </h2>
            <p className="text-sm text-[#132653]/75 flex items-center gap-1.5 mt-0.5 tabular-nums">
              <Calendar className="w-4 h-4 text-[#7545CF]" aria-hidden="true" />
              {formatIsoDateLongEs(booking.isoDate)} · {booking.startTime} –{' '}
              {booking.endTime}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de reserva"
            className="w-10 h-10 rounded-xl bg-white border border-[#132653]/15 flex items-center justify-center text-[#132653] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#F4F0FF]/45 rounded-2xl p-4 border border-[#132653]/8">
            <div>
              <dt className="text-xs font-bold text-[#7545CF]">Correo electrónico</dt>
              <dd className="font-semibold text-[#132653] mt-0.5 break-all">
                {booking.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#7545CF]">Teléfono / WhatsApp</dt>
              <dd className="font-semibold text-[#132653] mt-0.5 tabular-nums">
                {booking.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#7545CF]">Perfil</dt>
              <dd className="font-semibold text-[#132653] mt-0.5">
                {booking.profile}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#7545CF]">Tema de interés</dt>
              <dd className="font-semibold text-[#132653] mt-0.5">
                {booking.topic}
              </dd>
            </div>
            {booking.comment && (
              <div className="sm:col-span-2 pt-2 border-t border-[#132653]/10">
                <dt className="text-xs font-bold text-[#7545CF]">
                  Comentario de la persona
                </dt>
                <dd className="text-[#132653]/85 mt-0.5">{booking.comment}</dd>
              </div>
            )}
            {booking.cancellationReason && (
              <div className="sm:col-span-2 pt-2 border-t border-rose-200">
                <dt className="text-xs font-bold text-rose-700">
                  Motivo de cancelación
                </dt>
                <dd className="text-rose-900 mt-0.5">
                  {booking.cancellationReason}
                </dd>
              </div>
            )}
          </dl>

          <div>
            <label
              htmlFor="detail-meet-link"
              className="flex items-center gap-1.5 text-sm font-bold text-[#132653] mb-1.5"
            >
              <Video className="w-4 h-4 text-[#0B6E99]" aria-hidden="true" />
              Enlace de Google Meet asignado
            </label>
            <input
              id="detail-meet-link"
              type="url"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              placeholder="https://meet.google.com/xxx-yyyy-zzz"
              className="w-full rounded-xl border border-[#132653]/20 px-4 py-2.5 text-sm text-[#132653]"
            />
          </div>

          <div>
            <label
              htmlFor="detail-internal-notes"
              className="block text-sm font-bold text-[#132653] mb-1.5"
            >
              Notas internas de preparación
            </label>
            <textarea
              id="detail-internal-notes"
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Ej. Preparar ejemplos de agendas visuales y fichas de lectoescritura."
              className="w-full rounded-xl border border-[#132653]/20 px-4 py-2.5 text-sm text-[#132653]"
            />
          </div>

          {/* Direct WhatsApp & Email communication */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#132653]/10">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildWhatsAppUrl(booking.phone, whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Abrir WhatsApp
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={buildMailtoUrl(booking.email, mailSubject, whatsappText)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6F5FC] hover:bg-[#159DD8]/25 text-[#0B6E99] text-xs font-bold px-3.5 py-2.5 transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Enviar correo
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#132653]/20 bg-white hover:bg-[#F4F0FF] text-[#132653] text-sm font-bold px-4 py-2.5 cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-extrabold px-5 py-2.5 cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                Guardar notas
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
