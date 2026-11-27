import type {
  BookingRecord,
  ContactSummary,
  DemoDayOption,
  InterestTopic,
  MonthlyKpis,
  PublicBookingFormErrors,
  PublicBookingFormValues,
  ScheduleConfig,
  TimeSlot,
  VisitorProfile,
} from '../types';

export const CHILE_TIMEZONE_LABEL = 'Hora de Santiago de Chile (America/Santiago)';

export const VISITOR_PROFILES: VisitorProfile[] = [
  'Familia/Cuidador',
  'Técnico en Educación Diferencial',
  'Docente',
  'Otro',
];

export const INTEREST_TOPICS: InterestTopic[] = [
  'Materiales didácticos',
  'Pictogramas y apoyos visuales',
  'Organización de rutinas',
  'Recursos digitales',
];

export const DEFAULT_SCHEDULE_CONFIG: ScheduleConfig = {
  activeDays: [1, 3, 5], // Lunes, Miércoles y Viernes
  startTime: '16:00',
  endTime: '18:00',
  slotDurationMinutes: 15,
  blockedDates: [],
  googleCalendarUrl: '',
};

export const WEEKDAY_NAMES_ES: Record<number, { full: string; short: string }> = {
  0: { full: 'Domingo', short: 'Dom' },
  1: { full: 'Lunes', short: 'Lun' },
  2: { full: 'Martes', short: 'Mar' },
  3: { full: 'Miércoles', short: 'Mié' },
  4: { full: 'Jueves', short: 'Jue' },
  5: { full: 'Viernes', short: 'Vie' },
  6: { full: 'Sábado', short: 'Sáb' },
};

export const MONTH_NAMES_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const SHORT_MONTH_NAMES_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatIsoDateLongEs(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  const dow = WEEKDAY_NAMES_ES[date.getDay()]?.full ?? '';
  return `${dow} ${date.getDate()} de ${MONTH_NAMES_ES[date.getMonth()]} de ${date.getFullYear()}`;
}

export function formatIsoDateShortEs(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  const dow = WEEKDAY_NAMES_ES[date.getDay()]?.short ?? '';
  return `${dow} ${date.getDate()} ${SHORT_MONTH_NAMES_ES[date.getMonth()]}`;
}

export function formatMonthYearEs(year: number, monthIndex: number): string {
  const name = MONTH_NAMES_ES[monthIndex] ?? '';
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return 0;
  }
  return h * 60 + m;
}

function minutesToTime(totalMinutes: number): string {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const m = String(totalMinutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/**
 * Generates sequential appointment slots based on start time, end time, and duration.
 */
export function generateTimeSlots(
  startTime = '16:00',
  endTime = '18:00',
  durationMinutes = 15
): TimeSlot[] {
  const startMins = timeToMinutes(startTime);
  const endMins = timeToMinutes(endTime);
  const safeDuration = Math.max(10, Math.min(120, Math.round(durationMinutes)));

  if (endMins <= startMins) {
    return [];
  }

  const slots: TimeSlot[] = [];
  for (let mins = startMins; mins + safeDuration <= endMins; mins += safeDuration) {
    const start = minutesToTime(mins);
    const end = minutesToTime(mins + safeDuration);
    slots.push({
      id: `${start}-${end}`,
      start,
      end,
      label: `${start} – ${end}`,
    });
  }

  return slots;
}

/**
 * Convenience default: 8 15-minute slots from 16:00 to 18:00.
 */
export function generateFifteenMinuteSlots(): TimeSlot[] {
  return generateTimeSlots('16:00', '18:00', 15);
}

/**
 * Generates upcoming available dates respecting active weekdays and blocked dates.
 */
export function getUpcomingAvailableDays(
  config: ScheduleConfig = DEFAULT_SCHEDULE_CONFIG,
  fromDate: Date = new Date(),
  count = 9
): DemoDayOption[] {
  if (!config.activeDays.length) {
    return [];
  }

  const activeSet = new Set(config.activeDays);
  const blockedSet = new Set(config.blockedDates);
  const results: DemoDayOption[] = [];
  const cursor = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate()
  );

  for (let i = 0; i < 60 && results.length < count; i += 1) {
    const isoDate = toIsoDate(cursor);
    const dow = cursor.getDay();
    if (activeSet.has(dow) && !blockedSet.has(isoDate)) {
      const dayInfo = WEEKDAY_NAMES_ES[dow];
      const dayNum = cursor.getDate();
      const monthIdx = cursor.getMonth();
      const year = cursor.getFullYear();

      results.push({
        id: isoDate,
        dayName: dayInfo.full,
        shortLabel: `${dayInfo.short} ${dayNum} ${SHORT_MONTH_NAMES_ES[monthIdx]}`,
        fullDateLabel: `${dayInfo.full} ${dayNum} de ${MONTH_NAMES_ES[monthIdx]} de ${year}`,
        isoDate,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return results;
}

/**
 * Returns true if a date+startTime block is currently occupied by an active booking.
 * Cancelled bookings automatically free the slot.
 */
export function isSlotOccupied(
  bookings: BookingRecord[],
  isoDate: string,
  startTime: string
): boolean {
  return bookings.some(
    (b) =>
      b.isoDate === isoDate &&
      b.startTime === startTime &&
      b.status !== 'Cancelada'
  );
}

/**
 * Validates whether a configured Google Calendar embed URL is a safe HTTPS Google URL.
 */
export function isValidGoogleCalendarUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'calendar.google.com' ||
        parsed.hostname.endsWith('.google.com'))
    );
  } catch {
    return false;
  }
}

/**
 * Validates the updated 6-field public reservation form.
 */
export function validatePublicBookingForm(
  values: PublicBookingFormValues,
  selectedIsoDate: string | null,
  selectedSlotId: string | null
): PublicBookingFormErrors {
  const errors: PublicBookingFormErrors = {};

  if (!selectedIsoDate) {
    errors.date = 'Selecciona una fecha disponible en el calendario.';
  }

  if (!selectedSlotId) {
    errors.slot = 'Selecciona un bloque horario disponible antes de confirmar.';
  }

  const fullName = values.fullName.trim();
  if (fullName.length < 3 || !fullName.includes(' ')) {
    errors.fullName = 'Ingresa tu nombre y apellido completos.';
  }

  const email = values.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.email = 'Ingresa un correo electrónico de contacto.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Ingresa un correo electrónico válido (ej. nombre@correo.cl).';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Ingresa un teléfono o WhatsApp de contacto.';
  } else if (digits.length < 8 || digits.length > 15) {
    errors.phone = 'Ingresa un número válido (ej. +56 9 8765 4321).';
  }

  if (!values.profile) {
    errors.profile = 'Selecciona tu perfil de visitante.';
  }

  if (!values.topic) {
    errors.topic = 'Selecciona el tema principal de interés.';
  }

  return errors;
}

/**
 * Builds a clean WhatsApp click-to-chat URL with pre-filled Spanish text.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanDigits = phone.replace(/\D/g, '');
  const normalized =
    cleanDigits.length === 9 && cleanDigits.startsWith('9')
      ? `56${cleanDigits}`
      : cleanDigits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a mailto link with encoded subject and body.
 */
export function buildMailtoUrl(
  email: string,
  subject: string,
  body: string
): string {
  return `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function buildConfirmationMessage(booking: BookingRecord): string {
  const dateText = formatIsoDateLongEs(booking.isoDate);
  const meetPart = booking.meetLink.trim()
    ? ` Enlace de Google Meet: ${booking.meetLink.trim()}`
    : ' Modalidad: en línea mediante Google Meet (te enviaremos el enlace antes de iniciar).';
  return `Hola ${booking.fullName}, confirmamos tu orientación educativa en Educación Digital para el ${dateText} de ${booking.startTime} a ${booking.endTime} hrs (hora de Santiago de Chile), sobre "${booking.topic}".${meetPart} ¡Te esperamos!`;
}

export function buildCancellationMessage(booking: BookingRecord): string {
  const dateText = formatIsoDateLongEs(booking.isoDate);
  const reasonPart = booking.cancellationReason.trim()
    ? ` Motivo informado: ${booking.cancellationReason.trim()}.`
    : '';
  return `Hola ${booking.fullName}, te informamos que tu orientación educativa en Educación Digital del ${dateText} (${booking.startTime}–${booking.endTime} hrs) ha sido cancelada.${reasonPart} Si deseas reagendar otro horario disponible, puedes hacerlo desde nuestra página de Reservas.`;
}

/**
 * Computes monthly KPI counters for a given year and 0-based month index.
 */
export function computeMonthlyKpis(
  bookings: BookingRecord[],
  year: number,
  monthIndex: number
): MonthlyKpis {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const monthBookings = bookings.filter((b) => b.isoDate.startsWith(prefix));

  return {
    total: monthBookings.length,
    pending: monthBookings.filter((b) => b.status === 'Pendiente').length,
    confirmed: monthBookings.filter((b) => b.status === 'Confirmada').length,
    completed: monthBookings.filter((b) => b.status === 'Completada').length,
    cancelled: monthBookings.filter((b) => b.status === 'Cancelada').length,
  };
}

/**
 * Deduplicates contacts from all bookings by normalized email (fallback: phone digits).
 */
export function deriveContactsFromBookings(
  bookings: BookingRecord[]
): ContactSummary[] {
  const map = new Map<string, BookingRecord[]>();

  for (const booking of bookings) {
    const emailKey = booking.email.trim().toLowerCase();
    const phoneKey = booking.phone.replace(/\D/g, '');
    const key = emailKey || phoneKey || booking.id;
    const existing = map.get(key) ?? [];
    existing.push(booking);
    map.set(key, existing);
  }

  const summaries: ContactSummary[] = [];

  for (const [key, list] of map.entries()) {
    const sorted = [...list].sort((a, b) => {
      const cmpDate = b.isoDate.localeCompare(a.isoDate);
      if (cmpDate !== 0) return cmpDate;
      return b.startTime.localeCompare(a.startTime);
    });
    const latest = sorted[0];

    summaries.push({
      id: key,
      fullName: latest.fullName,
      phone: latest.phone,
      email: latest.email,
      profile: latest.profile,
      totalBookings: sorted.length,
      lastBookingDate: latest.isoDate,
      lastBookingTime: `${latest.startTime} – ${latest.endTime}`,
      lastStatus: latest.status,
      bookings: sorted,
    });
  }

  return summaries.sort((a, b) =>
    b.lastBookingDate.localeCompare(a.lastBookingDate)
  );
}

/**
 * Returns a Monday-first calendar grid (cells with isoDate & inCurrentMonth).
 */
export function getMonthCalendarGrid(
  year: number,
  monthIndex: number
): { isoDate: string; dayNumber: number; inCurrentMonth: boolean }[] {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
  const startOffset = (firstDay.getDay() + 6) % 7;

  const cells: { isoDate: string; dayNumber: number; inCurrentMonth: boolean }[] = [];

  // Leading days from previous month
  for (let i = startOffset - 1; i >= 0; i -= 1) {
    const d = new Date(year, monthIndex, -i);
    cells.push({
      isoDate: toIsoDate(d),
      dayNumber: d.getDate(),
      inCurrentMonth: false,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      isoDate: toIsoDate(d),
      dayNumber: day,
      inCurrentMonth: true,
    });
  }

  // Trailing days to complete full 7-day rows
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 1; i <= trailing; i += 1) {
      const d = new Date(year, monthIndex + 1, i);
      cells.push({
        isoDate: toIsoDate(d),
        dayNumber: d.getDate(),
        inCurrentMonth: false,
      });
    }
  }

  return cells;
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  // Mitigate Excel formula injection on untrusted leading characters
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Generates an Excel-compatible UTF-8 with BOM CSV string for bookings and contacts.
 */
export function buildBookingsCsv(bookings: BookingRecord[]): string {
  const headers = [
    'ID Reserva',
    'Fecha',
    'Hora Inicio',
    'Hora Término',
    'Nombre y Apellido',
    'Teléfono / WhatsApp',
    'Correo Electrónico',
    'Perfil',
    'Tema de Interés',
    'Estado',
    'Comentario',
    'Notas Internas',
    'Enlace Google Meet',
    'Motivo Cancelación',
  ];

  const sorted = [...bookings].sort((a, b) => {
    const cmp = a.isoDate.localeCompare(b.isoDate);
    return cmp !== 0 ? cmp : a.startTime.localeCompare(b.startTime);
  });

  const rows = sorted.map((b) =>
    [
      b.id,
      b.isoDate,
      b.startTime,
      b.endTime,
      b.fullName,
      b.phone,
      b.email,
      b.profile,
      b.topic,
      b.status,
      b.comment,
      b.internalNotes,
      b.meetLink,
      b.cancellationReason,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return `\uFEFF${headers.map(escapeCsvCell).join(',')}\r\n${rows.join('\r\n')}`;
}
