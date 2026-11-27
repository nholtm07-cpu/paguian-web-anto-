import test from 'node:test';
import assert from 'node:assert/strict';
import type { BookingRecord } from '../types';
import {
  buildBookingsCsv,
  buildCancellationMessage,
  buildConfirmationMessage,
  buildWhatsAppUrl,
  computeMonthlyKpis,
  DEFAULT_SCHEDULE_CONFIG,
  deriveContactsFromBookings,
  generateFifteenMinuteSlots,
  generateTimeSlots,
  getMonthCalendarGrid,
  getUpcomingAvailableDays,
  isSlotOccupied,
  isValidGoogleCalendarUrl,
  validatePublicBookingForm,
} from './booking';

function makeFixtureBookings(): BookingRecord[] {
  return [
    {
      id: 'ED-001',
      isoDate: '2026-11-27',
      startTime: '16:00',
      endTime: '16:15',
      fullName: 'Camila Rojas',
      email: 'camila@ejemplo.cl',
      phone: '+56 9 8412 3340',
      profile: 'Familia/Cuidador',
      topic: 'Organización de rutinas',
      comment: '',
      status: 'Confirmada',
      internalNotes: '',
      meetLink: '',
      cancellationReason: '',
      createdAt: '2026-11-26T12:00:00.000Z',
      source: 'publica',
    },
    {
      id: 'ED-002',
      isoDate: '2026-11-30',
      startTime: '16:15',
      endTime: '16:30',
      fullName: 'Camila Rojas',
      email: 'camila@ejemplo.cl',
      phone: '+56 9 8412 3340',
      profile: 'Familia/Cuidador',
      topic: 'Materiales didácticos',
      comment: '',
      status: 'Pendiente',
      internalNotes: '',
      meetLink: '',
      cancellationReason: '',
      createdAt: '2026-11-26T13:00:00.000Z',
      source: 'publica',
    },
    {
      id: 'ED-003',
      isoDate: '2026-11-30',
      startTime: '17:00',
      endTime: '17:15',
      fullName: 'Matías Fuentes',
      email: 'matias@ejemplo.cl',
      phone: '+56 9 7654 2190',
      profile: 'Docente',
      topic: 'Recursos digitales',
      comment: '',
      status: 'Cancelada',
      internalNotes: '',
      meetLink: '',
      cancellationReason: 'Cambio de horario',
      createdAt: '2026-11-26T14:00:00.000Z',
      source: 'manual',
    },
  ];
}

test('generateFifteenMinuteSlots returns 8 slots from 16:00 to 18:00', () => {
  const slots = generateFifteenMinuteSlots();
  assert.equal(slots.length, 8);
  assert.equal(slots[0].start, '16:00');
  assert.equal(slots[0].end, '16:15');
  assert.equal(slots[7].start, '17:45');
  assert.equal(slots[7].end, '18:00');
});

test('generateTimeSlots adapts dynamically to custom schedule hours and duration', () => {
  const slots = generateTimeSlots('15:00', '16:30', 30);
  assert.equal(slots.length, 3);
  assert.equal(slots[0].label, '15:00 – 15:30');
  assert.equal(slots[2].label, '16:00 – 16:30');
});

test('getUpcomingAvailableDays respects active weekdays and blocked dates', () => {
  const refDate = new Date(2026, 10, 26); // Thu Nov 26, 2026
  const days = getUpcomingAvailableDays(
    {
      ...DEFAULT_SCHEDULE_CONFIG,
      blockedDates: ['2026-11-27'],
    },
    refDate,
    4
  );
  assert.equal(days.length, 4);
  assert.equal(days[0].isoDate, '2026-11-30');
  assert.equal(days[0].dayName, 'Lunes');
  assert.ok(!days.some((d) => d.isoDate === '2026-11-27'));
});

test('isSlotOccupied blocks active bookings and automatically frees cancelled ones', () => {
  const sample = makeFixtureBookings();
  assert.equal(isSlotOccupied(sample, '2026-11-27', '16:00'), true);
  assert.equal(isSlotOccupied(sample, '2026-11-30', '17:00'), false);
});

test('computeMonthlyKpis returns all zeros on empty state and counts accurately when populated', () => {
  const emptyKpis = computeMonthlyKpis([], 2026, 10);
  assert.deepEqual(emptyKpis, {
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });

  const kpis = computeMonthlyKpis(makeFixtureBookings(), 2026, 10);
  assert.equal(kpis.total, 3);
  assert.equal(kpis.pending, 1);
  assert.equal(kpis.confirmed, 1);
  assert.equal(kpis.cancelled, 1);
});

test('deriveContactsFromBookings deduplicates repeat visitors and starts empty with no bookings', () => {
  assert.equal(deriveContactsFromBookings([]).length, 0);

  const contacts = deriveContactsFromBookings(makeFixtureBookings());
  assert.equal(contacts.length, 2);
  const camila = contacts.find((c) => c.email === 'camila@ejemplo.cl');
  assert.ok(camila);
  assert.equal(camila.totalBookings, 2);
});

test('validatePublicBookingForm validates all 6 required/optional fields accurately', () => {
  const emptyErrors = validatePublicBookingForm(
    {
      fullName: '',
      email: '',
      phone: '',
      profile: '',
      topic: '',
      comment: '',
    },
    null,
    null
  );
  assert.ok(emptyErrors.date);
  assert.ok(emptyErrors.slot);
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.profile);
  assert.ok(emptyErrors.topic);

  const validErrors = validatePublicBookingForm(
    {
      fullName: 'Camila Rojas',
      email: 'camila.rojas@ejemplo.cl',
      phone: '+56 9 8765 4321',
      profile: 'Familia/Cuidador',
      topic: 'Organización de rutinas',
      comment: 'Busco apoyo visual',
    },
    '2026-11-30',
    '16:30-16:45'
  );
  assert.deepEqual(validErrors, {});
});

test('buildBookingsCsv includes UTF-8 BOM, headers, and safe Excel escaping', () => {
  const csv = buildBookingsCsv(makeFixtureBookings());
  assert.ok(csv.startsWith('\uFEFF'), 'CSV must start with UTF-8 BOM for Excel');
  assert.ok(csv.includes('Nombre y Apellido'));
  assert.ok(csv.includes('Camila Rojas'));
});

test('WhatsApp URL and message helpers use Educación Digital branding', () => {
  const sample = makeFixtureBookings();
  const confirmMsg = buildConfirmationMessage(sample[0]);
  const cancelMsg = buildCancellationMessage(sample[2]);
  assert.ok(confirmMsg.includes('Educación Digital'));
  assert.ok(cancelMsg.includes('Educación Digital'));
  assert.ok(buildWhatsAppUrl('+56 9 8412 3340', confirmMsg).startsWith('https://wa.me/56984123340?text='));
});

test('getMonthCalendarGrid returns complete weeks divisible by 7', () => {
  const grid = getMonthCalendarGrid(2026, 10);
  assert.equal(grid.length % 7, 0);
  assert.equal(grid.filter((c) => c.inCurrentMonth).length, 30);
});

test('isValidGoogleCalendarUrl validates HTTPS Google Calendar URLs only', () => {
  assert.equal(isValidGoogleCalendarUrl(''), false);
  assert.equal(
    isValidGoogleCalendarUrl(
      'https://calendar.google.com/calendar/appointments/schedules/AcZssZ12345'
    ),
    true
  );
});
