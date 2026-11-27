export type PageId = 'inicio' | 'acerca' | 'reservas' | 'gestion';

export type AdminSectionId =
  | 'resumen'
  | 'agenda'
  | 'reservas'
  | 'contactos'
  | 'configuracion';

export type BookingStatus =
  | 'Pendiente'
  | 'Confirmada'
  | 'Completada'
  | 'Cancelada';

export type VisitorProfile =
  | 'Familia/Cuidador'
  | 'Técnico en Educación Diferencial'
  | 'Docente'
  | 'Otro';

export type InterestTopic =
  | 'Materiales didácticos'
  | 'Pictogramas y apoyos visuales'
  | 'Organización de rutinas'
  | 'Recursos digitales';

export interface PlatformFeature {
  id: string;
  title: string;
  description: string;
  iconName: 'blocks' | 'pictograms' | 'digital' | 'families' | 'inclusion';
  accentColor: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export interface AudienceItem {
  id: string;
  title: string;
  description: string;
  iconName: 'families' | 'technicians' | 'teachers' | 'students';
}

export interface ResourceRow {
  id: string;
  recurso: string;
  ejemploUso: string;
  beneficioEsperado: string;
}

export interface RoutineStep {
  step: number;
  activity: string;
  visualSupport: string;
  iconType: 'backpack' | 'sheet' | 'writing' | 'check' | 'box';
}

export interface OrientationInfoItem {
  id: string;
  label: string;
  value: string;
  detail: string;
  iconName: 'clock' | 'video' | 'layers' | 'academic';
}

export interface DemoDayOption {
  id: string;
  dayName: string;
  shortLabel: string;
  fullDateLabel: string;
  isoDate: string;
}

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
  label: string;
}

export interface ScheduleConfig {
  /** 0 = Domingo, 1 = Lunes, ..., 6 = Sábado */
  activeDays: number[];
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  /** ISO YYYY-MM-DD dates blocked (holidays / unavailable days) */
  blockedDates: string[];
  /** Optional Google Calendar Appointment Schedule URL */
  googleCalendarUrl: string;
}

export interface BookingRecord {
  id: string;
  isoDate: string;
  startTime: string;
  endTime: string;
  fullName: string;
  email: string;
  phone: string;
  profile: VisitorProfile;
  topic: InterestTopic;
  comment: string;
  status: BookingStatus;
  internalNotes: string;
  meetLink: string;
  cancellationReason: string;
  createdAt: string;
  source: 'publica' | 'manual';
}

export interface PublicBookingFormValues {
  fullName: string;
  email: string;
  phone: string;
  profile: VisitorProfile | '';
  topic: InterestTopic | '';
  comment: string;
}

export interface PublicBookingFormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  profile?: string;
  topic?: string;
  slot?: string;
  date?: string;
}

export interface ContactSummary {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  profile: VisitorProfile;
  totalBookings: number;
  lastBookingDate: string;
  lastBookingTime: string;
  lastStatus: BookingStatus;
  bookings: BookingRecord[];
}

export interface MonthlyKpis {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}
