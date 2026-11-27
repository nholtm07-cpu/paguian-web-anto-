import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Info,
  Layers,
  ShieldAlert,
  Video,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { ORIENTATION_INFO } from '../data/content';
import type {
  BookingRecord,
  InterestTopic,
  OrientationInfoItem,
  PublicBookingFormErrors,
  PublicBookingFormValues,
  VisitorProfile,
} from '../types';
import {
  CHILE_TIMEZONE_LABEL,
  formatIsoDateLongEs,
  generateTimeSlots,
  getUpcomingAvailableDays,
  INTEREST_TOPICS,
  isSlotOccupied,
  isValidGoogleCalendarUrl,
  validatePublicBookingForm,
  VISITOR_PROFILES,
} from '../utils/booking';

// ============================================================================
// INTEGRACIÓN REAL DE GOOGLE CALENDAR (HORARIOS DE CITAS)
// También puedes pegarla desde el Panel de Gestión > Configuración de Agenda.
// Reemplaza la cadena vacía por tu enlace real de página de reservas de Google
// Calendar, por ejemplo:
// "https://calendar.google.com/calendar/appointments/schedules/TU_CODIGO_AQUI"
// ============================================================================
export const GOOGLE_CALENDAR_EMBED_URL = '';

function InfoCardIcon({ iconName }: { iconName: OrientationInfoItem['iconName'] }) {
  const props = { className: 'w-6 h-6', 'aria-hidden': true as const };
  switch (iconName) {
    case 'clock':
      return <Clock {...props} />;
    case 'video':
      return <Video {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'academic':
      return <GraduationCap {...props} />;
  }
}

export function ReservasPage() {
  const { bookings, scheduleConfig, createBooking } = useBooking();

  const activeGoogleCalendarUrl =
    scheduleConfig.googleCalendarUrl.trim() || GOOGLE_CALENDAR_EMBED_URL.trim();
  const hasRealCalendar = isValidGoogleCalendarUrl(activeGoogleCalendarUrl);

  const upcomingDays = useMemo(
    () => getUpcomingAvailableDays(scheduleConfig, new Date(), 9),
    [scheduleConfig]
  );

  const timeSlots = useMemo(
    () =>
      generateTimeSlots(
        scheduleConfig.startTime,
        scheduleConfig.endTime,
        scheduleConfig.slotDurationMinutes
      ),
    [scheduleConfig]
  );

  const [selectedDayId, setSelectedDayId] = useState<string>(
    upcomingDays[0]?.id ?? ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<PublicBookingFormValues>({
    fullName: '',
    email: '',
    phone: '',
    profile: '',
    topic: '',
    comment: '',
  });
  const [formErrors, setFormErrors] = useState<PublicBookingFormErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);
  const [demoNoticeMessage, setDemoNoticeMessage] = useState<string>('');

  const schedulerSectionRef = useRef<HTMLElement | null>(null);

  // Keep selectedDayId valid when scheduleConfig changes (e.g. blocked dates or active days updated in Dashboard)
  useEffect(() => {
    if (!upcomingDays.length) {
      setSelectedDayId('');
      setSelectedSlotId(null);
      return;
    }
    if (!upcomingDays.some((d) => d.id === selectedDayId)) {
      setSelectedDayId(upcomingDays[0].id);
      setSelectedSlotId(null);
    }
  }, [upcomingDays, selectedDayId]);

  // Auto-select first available (non-occupied) slot when changing day or when bookings update
  useEffect(() => {
    if (!selectedDayId) {
      setSelectedSlotId(null);
      return;
    }
    const currentSlot = timeSlots.find((s) => s.id === selectedSlotId);
    const currentIsStillFree =
      currentSlot && !isSlotOccupied(bookings, selectedDayId, currentSlot.start);
    if (!currentIsStillFree) {
      const firstFree = timeSlots.find(
        (s) => !isSlotOccupied(bookings, selectedDayId, s.start)
      );
      setSelectedSlotId(firstFree?.id ?? null);
    }
  }, [selectedDayId, timeSlots, bookings, selectedSlotId]);

  const selectedDay =
    upcomingDays.find((day) => day.id === selectedDayId) ?? upcomingDays[0];
  const selectedSlot =
    timeSlots.find((slot) => slot.id === selectedSlotId) ?? null;

  const handleFieldChange = <K extends keyof PublicBookingFormValues>(
    field: K,
    value: PublicBookingFormValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field as keyof PublicBookingFormErrors]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmitBooking = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = validatePublicBookingForm(
      formValues,
      selectedDay?.isoDate ?? null,
      selectedSlotId
    );
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    if (!selectedDay || !selectedSlot || !formValues.profile || !formValues.topic) {
      return;
    }

    const result = createBooking({
      isoDate: selectedDay.isoDate,
      startTime: selectedSlot.start,
      endTime: selectedSlot.end,
      fullName: formValues.fullName,
      email: formValues.email,
      phone: formValues.phone,
      profile: formValues.profile,
      topic: formValues.topic,
      comment: formValues.comment,
      status: 'Pendiente',
      source: 'publica',
    });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setFormErrors({});
    setSubmitError('');
    setConfirmedBooking(result.booking);
  };

  const handleResetBooking = () => {
    setConfirmedBooking(null);
    setFormValues({
      fullName: '',
      email: '',
      phone: '',
      profile: '',
      topic: '',
      comment: '',
    });
    setFormErrors({});
    setSubmitError('');
  };

  const handleComplementaryButtonClick = () => {
    schedulerSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
    setDemoNoticeMessage(
      'Agenda integrada activa: selecciona un día y bloque disponible arriba. Las reservas se sincronizan en tiempo real con el Panel de Gestión.'
    );
  };

  return (
    <div className="space-y-14 sm:space-y-18">
      {/* 1. Encabezado */}
      <section className="bg-[#F4F0FF]/80 border-b border-[#132653]/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-sm font-bold text-[#7545CF] mb-2">
            Agenda de citas · Orientación breve en línea
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#132653] tracking-tight max-w-3xl">
            Reserva tu orientación educativa
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#132653]/85 max-w-3xl leading-relaxed">
            ¿Necesitas ideas para organizar una rutina visual o seleccionar materiales de apoyo al aprendizaje? Te invitamos a participar en una orientación breve de Educación Digital, destinada a conocer recursos y ejemplos de uso en el hogar o en espacios educativos.
          </p>
        </div>
      </section>

      {/* 2. ¿En qué consiste la orientación? */}
      <section
        aria-labelledby="consiste-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-bold text-[#0B6E99] mb-2">
            Detalles de la sesión
          </p>
          <h2
            id="consiste-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
          >
            ¿En qué consiste la orientación?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ORIENTATION_INFO.map((item, idx) => (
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
                <InfoCardIcon iconName={item.iconName} />
              </div>
              <p className="text-xs font-bold text-[#7545CF] mb-1">
                {item.label}
              </p>
              <h3 className="text-lg font-extrabold text-[#132653] mb-2">
                {item.id === 'duracion'
                  ? `${scheduleConfig.slotDurationMinutes} minutos`
                  : item.value}
              </h3>
              <p className="text-sm text-[#132653]/80 leading-relaxed">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 3. ¿Cómo reservar? y Aviso de privacidad */}
      <section
        aria-labelledby="como-reservar-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-[#FFCA43]/18 border border-[#FFCA43]/80 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFCA43] text-[#132653] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="como-reservar-titulo"
              className="text-xl sm:text-2xl font-extrabold text-[#132653]"
            >
              ¿Cómo reservar? y aviso de privacidad
            </h2>
            <p className="mt-2 text-base text-[#132653] leading-relaxed">
              Selecciona un horario disponible en el calendario, completa los datos solicitados y confirma la reserva. Evita incluir diagnósticos, antecedentes médicos o información personal de estudiantes en el formulario.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Integración de Google Calendar o Módulo Interactivo Sincronizado */}
      <section
        ref={schedulerSectionRef}
        aria-labelledby="calendario-titulo"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#7545CF] mb-1">
              {hasRealCalendar
                ? 'Agenda conectada con Google Calendar'
                : 'Agenda en tiempo real sincronizada con el Panel de Gestión'}
            </p>
            <h2
              id="calendario-titulo"
              className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight"
            >
              Horarios disponibles de orientación
            </h2>
          </div>
          <p className="text-sm font-semibold text-[#132653]/75">
            {CHILE_TIMEZONE_LABEL}
          </p>
        </div>

        {hasRealCalendar ? (
          <div className="bg-white rounded-3xl border border-[#132653]/14 shadow-xs overflow-hidden">
            <iframe
              src={activeGoogleCalendarUrl}
              title="Agenda de citas de Educación Digital en Google Calendar"
              className="w-full min-h-[680px] border-0"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#132653]/14 shadow-xs overflow-hidden">
            {confirmedBooking ? (
              /* Confirmation State */
              <div
                role="status"
                aria-live="polite"
                className="p-6 sm:p-10 bg-[#F4F0FF]/55"
              >
                <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 sm:p-8 border border-[#7545CF]/25 shadow-xs space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#7545CF] text-white flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#7545CF]">
                        Solicitud registrada como Pendiente · {confirmedBooking.id}
                      </p>
                      <h3 className="text-2xl font-extrabold text-[#132653] mt-0.5">
                        ¡Tu orientación educativa quedó agendada!
                      </h3>
                      <p className="text-sm sm:text-base text-[#132653]/80 mt-1">
                        Tu horario quedó reservado de inmediato en nuestra agenda y ya aparece en el Panel de Gestión para confirmación y envío del enlace de Google Meet.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#132653]/10 text-sm">
                    <div className="bg-[#F4F0FF]/60 rounded-xl p-4">
                      <dt className="font-bold text-[#7545CF]">Fecha seleccionada</dt>
                      <dd className="text-base font-extrabold text-[#132653] mt-1">
                        {formatIsoDateLongEs(confirmedBooking.isoDate)}
                      </dd>
                    </div>
                    <div className="bg-[#F4F0FF]/60 rounded-xl p-4">
                      <dt className="font-bold text-[#7545CF]">
                        Horario ({scheduleConfig.slotDurationMinutes} minutos)
                      </dt>
                      <dd className="text-base font-extrabold text-[#132653] mt-1 tabular-nums">
                        {confirmedBooking.startTime} – {confirmedBooking.endTime}
                      </dd>
                      <dd className="text-xs text-[#132653]/75 mt-0.5">
                        {CHILE_TIMEZONE_LABEL}
                      </dd>
                    </div>
                    <div className="bg-[#F4F0FF]/60 rounded-xl p-4">
                      <dt className="font-bold text-[#7545CF]">Participante</dt>
                      <dd className="text-base font-extrabold text-[#132653] mt-1">
                        {confirmedBooking.fullName}
                      </dd>
                      <dd className="text-xs text-[#132653]/80 mt-0.5">
                        {confirmedBooking.email} · {confirmedBooking.phone}
                      </dd>
                    </div>
                    <div className="bg-[#F4F0FF]/60 rounded-xl p-4">
                      <dt className="font-bold text-[#7545CF]">Tema y perfil</dt>
                      <dd className="text-base font-extrabold text-[#132653] mt-1">
                        {confirmedBooking.topic}
                      </dd>
                      <dd className="text-xs text-[#132653]/75 mt-0.5">
                        {confirmedBooking.profile} · En línea vía Google Meet
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetBooking}
                      className="inline-flex items-center justify-center rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-bold text-sm px-5 py-3 transition-colors cursor-pointer"
                    >
                      Agendar otra orientación
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Interactive Synced Calendar + 6-Field Form */
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#132653]/12">
                {/* Left Column: Day & 15-min Slot Picker */}
                <div className="lg:col-span-6 p-6 sm:p-8 space-y-6">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#7545CF] mb-1">
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      <span>Paso 1: Elige una fecha disponible</span>
                    </div>

                    {upcomingDays.length === 0 ? (
                      <p className="mt-3 text-sm text-[#132653]/80 bg-[#F4F0FF] rounded-xl p-4">
                        Actualmente no hay días habilitados en la configuración de la agenda.
                      </p>
                    ) : (
                      <div
                        role="group"
                        aria-label="Días disponibles para orientación"
                        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3"
                      >
                        {upcomingDays.map((day) => {
                          const isSelected = day.id === selectedDayId;
                          const freeCount = timeSlots.filter(
                            (slot) =>
                              !isSlotOccupied(bookings, day.isoDate, slot.start)
                          ).length;
                          return (
                            <button
                              key={day.id}
                              type="button"
                              onClick={() => setSelectedDayId(day.id)}
                              aria-pressed={isSelected}
                              className={`rounded-xl px-3.5 py-3 text-left border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#7545CF] border-[#7545CF] text-white shadow-xs'
                                  : 'bg-white border-[#132653]/15 text-[#132653] hover:bg-[#F4F0FF]'
                              }`}
                            >
                              <span
                                className={`block text-xs font-bold ${
                                  isSelected ? 'text-white/85' : 'text-[#7545CF]'
                                }`}
                              >
                                {day.dayName}
                              </span>
                              <span className="block text-sm font-extrabold mt-0.5 tabular-nums">
                                {day.shortLabel}
                              </span>
                              <span
                                className={`block text-[11px] font-semibold mt-0.5 tabular-nums ${
                                  isSelected
                                    ? 'text-white/85'
                                    : freeCount > 0
                                    ? 'text-[#0B6E99]'
                                    : 'text-rose-700'
                                }`}
                              >
                                {freeCount > 0
                                  ? `${freeCount} cupos`
                                  : 'Sin cupos'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#0B6E99]">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        <span>
                          Paso 2: Elige un bloque de {scheduleConfig.slotDurationMinutes} min ({scheduleConfig.startTime} a {scheduleConfig.endTime})
                        </span>
                      </div>
                    </div>

                    <div
                      role="group"
                      aria-label="Bloques horarios disponibles"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                    >
                      {timeSlots.map((slot) => {
                        const occupied = selectedDay
                          ? isSlotOccupied(bookings, selectedDay.isoDate, slot.start)
                          : false;
                        const isSelected = !occupied && slot.id === selectedSlotId;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={occupied}
                            onClick={() => {
                              setSelectedSlotId(slot.id);
                              if (formErrors.slot) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  slot: undefined,
                                }));
                              }
                            }}
                            aria-pressed={isSelected}
                            aria-label={
                              occupied
                                ? `Bloque de ${slot.start} a ${slot.end}, ocupado`
                                : `Bloque de ${slot.start} a ${slot.end}`
                            }
                            className={`rounded-xl py-3 px-2 text-center font-extrabold text-sm tabular-nums border transition-colors ${
                              occupied
                                ? 'bg-slate-100 border-slate-200 text-[#132653]/40 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-[#132653] border-[#132653] text-white shadow-xs cursor-pointer'
                                : 'bg-[#F4F0FF]/55 border-[#132653]/15 text-[#132653] hover:bg-[#F4F0FF] cursor-pointer'
                            }`}
                          >
                            {slot.start}
                            <span
                              className={`block text-[11px] font-semibold mt-0.5 ${
                                occupied
                                  ? 'text-rose-700/80 no-underline'
                                  : isSelected
                                  ? 'text-white/80'
                                  : 'text-[#132653]/65'
                              }`}
                            >
                              {occupied ? 'Ocupado' : `a ${slot.end}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {formErrors.slot && (
                      <p
                        role="alert"
                        className="mt-2.5 text-sm font-bold text-red-700 flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {formErrors.slot}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Column: 6-Field Attendee Details Form */}
                <div className="lg:col-span-6 p-6 sm:p-8 bg-[#F4F0FF]/40">
                  <div className="mb-5 pb-4 border-b border-[#132653]/10">
                    <p className="text-xs font-bold text-[#7545CF]">
                      Paso 3: Completa tus datos para confirmar
                    </p>
                    <h3 className="text-lg font-extrabold text-[#132653] mt-1">
                      Orientación educativa — Educación Digital
                    </h3>
                    {selectedDay && selectedSlot ? (
                      <p className="text-sm font-semibold text-[#132653]/80 mt-1.5 tabular-nums">
                        {selectedDay.fullDateLabel} · {selectedSlot.label}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-rose-700 mt-1.5">
                        No quedan cupos libres para esta fecha. Selecciona otro día.
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {submitError}
                    </div>
                  )}

                  <form onSubmit={handleSubmitBooking} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="reserva-nombre-completo"
                        className="block text-sm font-bold text-[#132653] mb-1.5"
                      >
                        Nombre y apellido{' '}
                        <span aria-hidden="true" className="text-[#7545CF]">*</span>
                      </label>
                      <input
                        id="reserva-nombre-completo"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={formValues.fullName}
                        onChange={(e) =>
                          handleFieldChange('fullName', e.target.value)
                        }
                        aria-invalid={Boolean(formErrors.fullName)}
                        aria-describedby={
                          formErrors.fullName ? 'error-fullName' : undefined
                        }
                        placeholder="Ej. Camila Rojas Morales"
                        className={`w-full rounded-xl bg-white px-4 py-2.5 text-base text-[#132653] border transition-colors ${
                          formErrors.fullName
                            ? 'border-red-600'
                            : 'border-[#132653]/20 focus:border-[#7545CF]'
                        }`}
                      />
                      {formErrors.fullName && (
                        <p
                          id="error-fullName"
                          role="alert"
                          className="mt-1 text-xs font-bold text-red-700 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {formErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="reserva-correo"
                          className="block text-sm font-bold text-[#132653] mb-1.5"
                        >
                          Correo electrónico{' '}
                          <span aria-hidden="true" className="text-[#7545CF]">*</span>
                        </label>
                        <input
                          id="reserva-correo"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={formValues.email}
                          onChange={(e) =>
                            handleFieldChange('email', e.target.value)
                          }
                          aria-invalid={Boolean(formErrors.email)}
                          aria-describedby={
                            formErrors.email ? 'error-email' : undefined
                          }
                          placeholder="nombre@correo.cl"
                          className={`w-full rounded-xl bg-white px-4 py-2.5 text-base text-[#132653] border transition-colors ${
                            formErrors.email
                              ? 'border-red-600'
                              : 'border-[#132653]/20 focus:border-[#7545CF]'
                          }`}
                        />
                        {formErrors.email && (
                          <p
                            id="error-email"
                            role="alert"
                            className="mt-1 text-xs font-bold text-red-700 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {formErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="reserva-telefono"
                          className="block text-sm font-bold text-[#132653] mb-1.5"
                        >
                          Teléfono / WhatsApp{' '}
                          <span aria-hidden="true" className="text-[#7545CF]">*</span>
                        </label>
                        <input
                          id="reserva-telefono"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          value={formValues.phone}
                          onChange={(e) =>
                            handleFieldChange('phone', e.target.value)
                          }
                          aria-invalid={Boolean(formErrors.phone)}
                          aria-describedby={
                            formErrors.phone ? 'error-phone' : undefined
                          }
                          placeholder="+56 9 8765 4321"
                          className={`w-full rounded-xl bg-white px-4 py-2.5 text-base text-[#132653] border transition-colors ${
                            formErrors.phone
                              ? 'border-red-600'
                              : 'border-[#132653]/20 focus:border-[#7545CF]'
                          }`}
                        />
                        {formErrors.phone && (
                          <p
                            id="error-phone"
                            role="alert"
                            className="mt-1 text-xs font-bold text-red-700 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {formErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="reserva-perfil"
                          className="block text-sm font-bold text-[#132653] mb-1.5"
                        >
                          Perfil del visitante{' '}
                          <span aria-hidden="true" className="text-[#7545CF]">*</span>
                        </label>
                        <select
                          id="reserva-perfil"
                          name="profile"
                          required
                          value={formValues.profile}
                          onChange={(e) =>
                            handleFieldChange(
                              'profile',
                              e.target.value as VisitorProfile | ''
                            )
                          }
                          aria-invalid={Boolean(formErrors.profile)}
                          aria-describedby={
                            formErrors.profile ? 'error-profile' : undefined
                          }
                          className={`w-full rounded-xl bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#132653] border transition-colors ${
                            formErrors.profile
                              ? 'border-red-600'
                              : 'border-[#132653]/20 focus:border-[#7545CF]'
                          }`}
                        >
                          <option value="">Selecciona tu perfil</option>
                          {VISITOR_PROFILES.map((profile) => (
                            <option key={profile} value={profile}>
                              {profile}
                            </option>
                          ))}
                        </select>
                        {formErrors.profile && (
                          <p
                            id="error-profile"
                            role="alert"
                            className="mt-1 text-xs font-bold text-red-700 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {formErrors.profile}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="reserva-tema"
                          className="block text-sm font-bold text-[#132653] mb-1.5"
                        >
                          Tema de interés{' '}
                          <span aria-hidden="true" className="text-[#7545CF]">*</span>
                        </label>
                        <select
                          id="reserva-tema"
                          name="topic"
                          required
                          value={formValues.topic}
                          onChange={(e) =>
                            handleFieldChange(
                              'topic',
                              e.target.value as InterestTopic | ''
                            )
                          }
                          aria-invalid={Boolean(formErrors.topic)}
                          aria-describedby={
                            formErrors.topic ? 'error-topic' : undefined
                          }
                          className={`w-full rounded-xl bg-white px-3.5 py-2.5 text-sm sm:text-base text-[#132653] border transition-colors ${
                            formErrors.topic
                              ? 'border-red-600'
                              : 'border-[#132653]/20 focus:border-[#7545CF]'
                          }`}
                        >
                          <option value="">Selecciona un tema</option>
                          {INTEREST_TOPICS.map((topic) => (
                            <option key={topic} value={topic}>
                              {topic}
                            </option>
                          ))}
                        </select>
                        {formErrors.topic && (
                          <p
                            id="error-topic"
                            role="alert"
                            className="mt-1 text-xs font-bold text-red-700 flex items-center gap-1"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {formErrors.topic}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reserva-comentario"
                        className="block text-sm font-bold text-[#132653] mb-1.5"
                      >
                        Comentario breve (opcional)
                      </label>
                      <textarea
                        id="reserva-comentario"
                        name="comment"
                        rows={2}
                        value={formValues.comment}
                        onChange={(e) =>
                          handleFieldChange('comment', e.target.value)
                        }
                        aria-describedby="ayuda-comentario"
                        placeholder="Ej. Me interesa conocer ejemplos de pictogramas para rutinas en casa."
                        className="w-full rounded-xl bg-white px-4 py-2.5 text-sm sm:text-base text-[#132653] border border-[#132653]/20 focus:border-[#7545CF]"
                      />
                      <p
                        id="ayuda-comentario"
                        className="mt-1 text-xs text-[#132653]/75"
                      >
                        No incluyas diagnósticos médicos, antecedentes clínicos ni datos personales de estudiantes.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-2 inline-flex items-center justify-center rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-extrabold text-base px-6 py-3.5 shadow-xs transition-colors cursor-pointer"
                    >
                      Confirmar reserva de orientación
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Discreet developer/academic note for Google Calendar URL setup */}
            <div className="bg-slate-50 border-t border-[#132653]/10 px-6 py-4 flex items-start gap-3 text-xs sm:text-sm text-[#132653]/80">
              <Info className="w-4 h-4 text-[#7545CF] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong>Sincronización activa:</strong> cada reserva se registra en el <strong>Panel de Gestión</strong> y ocupa el bloque de inmediato. Si prefieres incrustar Google Calendar, pega tu enlace en{' '}
                <code className="font-mono text-xs bg-[#F4F0FF] text-[#132653] px-1.5 py-0.5 rounded">
                  GOOGLE_CALENDAR_EMBED_URL
                </code>{' '}
                en{' '}
                <code className="font-mono text-xs bg-[#F4F0FF] text-[#132653] px-1.5 py-0.5 rounded">
                  src/pages/ReservasPage.tsx
                </code>{' '}
                o desde Configuración de Agenda.
              </p>
            </div>
          </div>
        )}

        {/* Complementary Action Button ("Agendar una orientación") */}
        <div className="mt-8 bg-[#F4F0FF] rounded-2xl p-6 border border-[#7545CF]/18 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-base font-extrabold text-[#132653]">
              ¿Prefieres abrir la página de reservas directamente?
            </p>
            <p className="text-sm text-[#132653]/80 mt-0.5">
              {hasRealCalendar
                ? 'Accede directamente a la agenda de citas de Google Calendar en una nueva pestaña.'
                : 'Botón complementario vinculado a la agenda sincronizada o a GOOGLE_CALENDAR_EMBED_URL cuando se configure.'}
            </p>
          </div>

          {hasRealCalendar ? (
            <a
              href={activeGoogleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-bold text-base px-6 py-3.5 shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              Agendar una orientación
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleComplementaryButtonClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white font-bold text-base px-6 py-3.5 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Agendar una orientación
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {demoNoticeMessage && !hasRealCalendar && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 text-sm font-semibold text-[#7545CF]"
          >
            {demoNoticeMessage}
          </p>
        )}
      </section>
    </div>
  );
}
