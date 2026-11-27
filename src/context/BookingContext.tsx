import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  BookingRecord,
  BookingStatus,
  InterestTopic,
  ScheduleConfig,
  VisitorProfile,
} from '../types';
import { sanitizeHttpsUrl, verifyAdminCredentials } from '../utils/auth';
import { DEFAULT_SCHEDULE_CONFIG, isSlotOccupied } from '../utils/booking';

const STORAGE_DB_KEY = 'educacion_digital_db_v2';

// Legacy storage keys containing previous demo/seed data to purge automatically
const LEGACY_STORAGE_KEYS = [
  'eduinclusion_bookings_v1',
  'eduinclusion_schedule_v1',
  'eduinclusion_admin_auth_v1',
];

interface PersistedDbState {
  bookings: BookingRecord[];
  scheduleConfig: ScheduleConfig;
}

export interface CreateBookingInput {
  isoDate: string;
  startTime: string;
  endTime: string;
  fullName: string;
  email: string;
  phone: string;
  profile: VisitorProfile;
  topic: InterestTopic;
  comment?: string;
  status?: BookingStatus;
  internalNotes?: string;
  meetLink?: string;
  source?: 'publica' | 'manual';
}

interface BookingContextValue {
  bookings: BookingRecord[];
  scheduleConfig: ScheduleConfig;
  isAdminAuthenticated: boolean;
  createBooking: (
    input: CreateBookingInput
  ) => { ok: true; booking: BookingRecord } | { ok: false; error: string };
  confirmBooking: (bookingId: string) => BookingRecord | null;
  cancelBooking: (bookingId: string, reason?: string) => BookingRecord | null;
  completeBooking: (bookingId: string) => BookingRecord | null;
  updateBookingDetails: (
    bookingId: string,
    updates: { internalNotes: string; meetLink: string }
  ) => BookingRecord | null;
  updateScheduleConfig: (nextConfig: ScheduleConfig) => void;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  logoutAdmin: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function purgeLegacyDemoStorage(): void {
  try {
    for (const oldKey of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(oldKey);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

function loadInitialDbState(): PersistedDbState {
  purgeLegacyDemoStorage();

  try {
    const raw = window.localStorage.getItem(STORAGE_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedDbState>;
      const validBookings = Array.isArray(parsed.bookings)
        ? (parsed.bookings as BookingRecord[])
        : [];
      const parsedSchedule = parsed.scheduleConfig;
      const validSchedule: ScheduleConfig =
        parsedSchedule && Array.isArray(parsedSchedule.activeDays)
          ? {
              ...DEFAULT_SCHEDULE_CONFIG,
              ...parsedSchedule,
              blockedDates: Array.isArray(parsedSchedule.blockedDates)
                ? parsedSchedule.blockedDates
                : [],
              googleCalendarUrl:
                typeof parsedSchedule.googleCalendarUrl === 'string'
                  ? parsedSchedule.googleCalendarUrl
                  : '',
            }
          : DEFAULT_SCHEDULE_CONFIG;

      return { bookings: validBookings, scheduleConfig: validSchedule };
    }
  } catch {
    // Fall back to completely empty state
  }

  return {
    bookings: [],
    scheduleConfig: DEFAULT_SCHEDULE_CONFIG,
  };
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [initialDb] = useState<PersistedDbState>(() => loadInitialDbState());
  const [bookings, setBookings] = useState<BookingRecord[]>(initialDb.bookings);
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig>(
    initialDb.scheduleConfig
  );
  // Keep admin auth strictly in React memory (never persisted in localStorage)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);

  // Persist clean v2 state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedDbState = { bookings, scheduleConfig };
      window.localStorage.setItem(STORAGE_DB_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings, scheduleConfig]);

  // Real-time cross-tab synchronization
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_DB_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<PersistedDbState>;
          if (Array.isArray(parsed.bookings)) {
            setBookings(parsed.bookings as BookingRecord[]);
          }
          if (parsed.scheduleConfig && Array.isArray(parsed.scheduleConfig.activeDays)) {
            setScheduleConfig({
              ...DEFAULT_SCHEDULE_CONFIG,
              ...parsed.scheduleConfig,
            });
          }
        } catch {
          // Ignore malformed external updates
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const createBooking = useCallback(
    (
      input: CreateBookingInput
    ): { ok: true; booking: BookingRecord } | { ok: false; error: string } => {
      if (isSlotOccupied(bookings, input.isoDate, input.startTime)) {
        return {
          ok: false,
          error:
            'Este bloque horario ya fue reservado. Por favor elige otro horario disponible.',
        };
      }

      const idSuffix = String(Date.now()).slice(-4);
      const newBooking: BookingRecord = {
        id: `ED-${input.isoDate.replace(/-/g, '').slice(2)}-${idSuffix}`,
        isoDate: input.isoDate,
        startTime: input.startTime,
        endTime: input.endTime,
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        profile: input.profile,
        topic: input.topic,
        comment: (input.comment ?? '').trim(),
        status: input.status ?? 'Pendiente',
        internalNotes: (input.internalNotes ?? '').trim(),
        meetLink: sanitizeHttpsUrl(input.meetLink ?? ''),
        cancellationReason: '',
        createdAt: new Date().toISOString(),
        source: input.source ?? 'publica',
      };

      setBookings((prev) => [newBooking, ...prev]);
      return { ok: true, booking: newBooking };
    },
    [bookings]
  );

  const confirmBooking = useCallback(
    (bookingId: string): BookingRecord | null => {
      let updatedRecord: BookingRecord | null = null;
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item;
          updatedRecord = {
            ...item,
            status: 'Confirmada',
            cancellationReason: '',
          };
          return updatedRecord;
        })
      );
      return updatedRecord;
    },
    []
  );

  const cancelBooking = useCallback(
    (bookingId: string, reason = ''): BookingRecord | null => {
      let updatedRecord: BookingRecord | null = null;
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item;
          updatedRecord = {
            ...item,
            status: 'Cancelada',
            cancellationReason: reason.trim(),
          };
          return updatedRecord;
        })
      );
      return updatedRecord;
    },
    []
  );

  const completeBooking = useCallback(
    (bookingId: string): BookingRecord | null => {
      let updatedRecord: BookingRecord | null = null;
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item;
          updatedRecord = {
            ...item,
            status: 'Completada',
          };
          return updatedRecord;
        })
      );
      return updatedRecord;
    },
    []
  );

  const updateBookingDetails = useCallback(
    (
      bookingId: string,
      updates: { internalNotes: string; meetLink: string }
    ): BookingRecord | null => {
      let updatedRecord: BookingRecord | null = null;
      const safeMeet = sanitizeHttpsUrl(updates.meetLink);
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id !== bookingId) return item;
          updatedRecord = {
            ...item,
            internalNotes: updates.internalNotes.trim(),
            meetLink: safeMeet,
          };
          return updatedRecord;
        })
      );
      return updatedRecord;
    },
    []
  );

  const updateScheduleConfig = useCallback((nextConfig: ScheduleConfig) => {
    setScheduleConfig(nextConfig);
  }, []);

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const envEmail = import.meta.env.VITE_ADMIN_EMAIL as string | undefined;
      const envPassword = import.meta.env.VITE_ADMIN_PASSWORD as
        | string
        | undefined;
      const ok = await verifyAdminCredentials(
        email,
        password,
        envEmail,
        envPassword
      );
      if (ok) {
        setIsAdminAuthenticated(true);
      }
      return ok;
    },
    []
  );

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({
      bookings,
      scheduleConfig,
      isAdminAuthenticated,
      createBooking,
      confirmBooking,
      cancelBooking,
      completeBooking,
      updateBookingDetails,
      updateScheduleConfig,
      loginAdmin,
      logoutAdmin,
    }),
    [
      bookings,
      scheduleConfig,
      isAdminAuthenticated,
      createBooking,
      confirmBooking,
      cancelBooking,
      completeBooking,
      updateBookingDetails,
      updateScheduleConfig,
      loginAdmin,
      logoutAdmin,
    ]
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking debe usarse dentro de BookingProvider');
  }
  return ctx;
}
