import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { AdminLogin } from '../components/dashboard/AdminLogin';
import {
  BookingDetailModal,
  CancelBookingModal,
  ManualBookingModal,
} from '../components/dashboard/BookingModals';
import { BookingsManagerView } from '../components/dashboard/BookingsManagerView';
import { ContactsDirectoryView } from '../components/dashboard/ContactsDirectoryView';
import { DashboardOverview } from '../components/dashboard/DashboardOverview';
import { MonthlyAgendaView } from '../components/dashboard/MonthlyAgendaView';
import { ScheduleSettingsView } from '../components/dashboard/ScheduleSettingsView';
import { useBooking } from '../context/BookingContext';
import type { AdminSectionId, BookingRecord, PageId } from '../types';
import {
  buildBookingsCsv,
  buildCancellationMessage,
  buildConfirmationMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  toIsoDate,
} from '../utils/booking';

interface DashboardPageProps {
  onNavigatePublic: (page: PageId) => void;
}

interface ActionToast {
  id: number;
  title: string;
  description: string;
  whatsappUrl?: string;
  mailtoUrl?: string;
}

const SIDEBAR_ITEMS: {
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'resumen', label: 'Resumen General', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda Mensual', icon: CalendarDays },
  { id: 'reservas', label: 'Gestión de Reservas', icon: ClipboardList },
  { id: 'contactos', label: 'Directorio de Contactos', icon: Users },
  { id: 'configuracion', label: 'Configuración de Agenda', icon: Settings },
];

export function DashboardPage({ onNavigatePublic }: DashboardPageProps) {
  const {
    bookings,
    scheduleConfig,
    isAdminAuthenticated,
    confirmBooking,
    cancelBooking,
    completeBooking,
    updateBookingDetails,
    updateScheduleConfig,
    logoutAdmin,
  } = useBooking();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('resumen');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualInitialDate, setManualInitialDate] = useState<string | undefined>(
    undefined
  );
  const [manualInitialStart, setManualInitialStart] = useState<
    string | undefined
  >(undefined);
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<BookingRecord | null>(null);
  const [toast, setToast] = useState<ActionToast | null>(null);

  if (!isAdminAuthenticated) {
    return <AdminLogin onBackToSite={() => onNavigatePublic('inicio')} />;
  }

  const pendingCount = bookings.filter((b) => b.status === 'Pendiente').length;
  const activeNavMeta =
    SIDEBAR_ITEMS.find((i) => i.id === activeSection) ?? SIDEBAR_ITEMS[0];

  const showToast = (nextToast: Omit<ActionToast, 'id'>) => {
    setToast({ id: Date.now(), ...nextToast });
  };

  const handleConfirm = (booking: BookingRecord) => {
    const updated = confirmBooking(booking.id);
    const target = updated ?? { ...booking, status: 'Confirmada' as const };
    const message = buildConfirmationMessage(target);
    showToast({
      title: `Cita confirmada: ${target.fullName}`,
      description: `Se confirmó el bloque ${target.startTime} – ${target.endTime}. Puedes enviar el aviso inmediato por WhatsApp o correo.`,
      whatsappUrl: buildWhatsAppUrl(target.phone, message),
      mailtoUrl: buildMailtoUrl(
        target.email,
        `Confirmación de orientación — Educación Digital (${target.isoDate})`,
        message
      ),
    });
  };

  const handleCancelConfirmed = (bookingId: string, reason: string) => {
    const original = bookings.find((b) => b.id === bookingId);
    const updated = cancelBooking(bookingId, reason);
    const target = updated ?? (original ? { ...original, status: 'Cancelada' as const, cancellationReason: reason } : null);
    if (!target) return;
    const message = buildCancellationMessage(target);
    showToast({
      title: `Cita cancelada y horario liberado`,
      description: `El bloque ${target.startTime} – ${target.endTime} del ${target.isoDate} volvió a estar disponible en la página pública.`,
      whatsappUrl: buildWhatsAppUrl(target.phone, message),
      mailtoUrl: buildMailtoUrl(
        target.email,
        `Aviso de cancelación — Educación Digital (${target.isoDate})`,
        message
      ),
    });
  };

  const handleComplete = (booking: BookingRecord) => {
    completeBooking(booking.id);
    showToast({
      title: `Orientación marcada como completada`,
      description: `Se registró como completada la cita de ${booking.fullName}.`,
    });
  };

  const handleSaveDetails = (
    bookingId: string,
    updates: { internalNotes: string; meetLink: string }
  ) => {
    updateBookingDetails(bookingId, updates);
    showToast({
      title: 'Ficha actualizada',
      description: 'Se guardaron las notas internas y el enlace de Google Meet.',
    });
  };

  const handleOpenManual = (isoDate?: string, startTime?: string) => {
    setManualInitialDate(isoDate);
    setManualInitialStart(startTime);
    setManualModalOpen(true);
  };

  const handleExportCsv = () => {
    const csvContent = buildBookingsCsv(bookings);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `educacion-digital-reservas-contactos-${toIsoDate(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast({
      title: 'Archivo CSV descargado',
      description:
        'Se exportaron todas las reservas y contactos con codificación UTF-8 compatible con Excel.',
    });
  };

  const handleLogout = () => {
    logoutAdmin();
    onNavigatePublic('inicio');
  };

  const selectSection = (id: AdminSectionId) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen bg-[#F4F0FF]/55 text-[#132653] flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Menú del panel de gestión"
        className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#132653] text-white border-r border-white/10 min-h-screen sticky top-0 h-screen"
      >
        <div className="px-5 py-5 border-b border-white/12">
          <p className="text-xs font-bold text-[#FFCA43]">
            Panel de Gestión
          </p>
          <p className="text-lg font-extrabold tracking-tight mt-0.5">
            Educación Digital
          </p>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#7545CF] text-white shadow-xs'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'reservas' && pendingCount > 0 && (
                  <span className="rounded-md bg-[#FFCA43] text-[#132653] text-xs font-extrabold px-1.5 py-0.5 tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/12 space-y-1.5">
          <button
            type="button"
            onClick={() => onNavigatePublic('reservas')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white/85 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Ver página de Reservas
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#FFCA43] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#132653]/60"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <aside
            aria-label="Menú móvil del panel de gestión"
            className="w-72 max-w-[85vw] bg-[#132653] text-white h-full flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/12 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#FFCA43]">Panel de Gestión</p>
                <p className="text-base font-extrabold">Educación Digital</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Cerrar menú lateral"
                className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSection(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#7545CF] text-white'
                        : 'text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'reservas' && pendingCount > 0 && (
                      <span className="rounded-md bg-[#FFCA43] text-[#132653] text-xs font-extrabold px-1.5 py-0.5 tabular-nums">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-white/12 space-y-1.5">
              <button
                type="button"
                onClick={() => onNavigatePublic('inicio')}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Volver al sitio público
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#FFCA43] hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Dashboard Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#132653]/10 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Abrir menú del panel"
              className="lg:hidden w-10 h-10 rounded-xl border border-[#132653]/15 flex items-center justify-center text-[#132653] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <nav aria-label="Ruta actual" className="flex items-center gap-2 text-sm truncate">
              <span className="font-bold text-[#132653]/60 hidden sm:inline">
                Panel de Gestión
              </span>
              <span className="text-[#132653]/35 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-extrabold text-[#132653] truncate">
                {activeNavMeta.label}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigatePublic('inicio')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#132653]/18 bg-white hover:bg-[#F4F0FF] text-[#132653] text-xs sm:text-sm font-bold px-3.5 py-2 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Sitio público
            </button>
          </div>
        </header>

        {/* Action Toast with Quick WhatsApp & Email */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 sm:mx-6 lg:mx-8 mt-5 bg-white border border-[#7545CF]/30 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#7545CF] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-extrabold text-[#132653]">
                  {toast.title}
                </p>
                <p className="text-xs sm:text-sm text-[#132653]/80 mt-0.5">
                  {toast.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {toast.whatsappUrl && (
                <a
                  href={toast.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Avisar por WhatsApp
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              {toast.mailtoUrl && (
                <a
                  href={toast.mailtoUrl}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6F5FC] hover:bg-[#159DD8]/25 text-[#0B6E99] text-xs font-bold px-3.5 py-2 whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  Enviar correo
                </a>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Cerrar notificación"
                className="w-8 h-8 rounded-lg hover:bg-[#F4F0FF] flex items-center justify-center text-[#132653]/70 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Active Dashboard View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'resumen' && (
            <DashboardOverview
              bookings={bookings}
              onConfirmBooking={handleConfirm}
              onRequestCancelBooking={setCancelTarget}
              onOpenManualBooking={() => handleOpenManual()}
              onExportCsv={handleExportCsv}
              onOpenDetail={setDetailTarget}
            />
          )}

          {activeSection === 'agenda' && (
            <MonthlyAgendaView
              bookings={bookings}
              scheduleConfig={scheduleConfig}
              onConfirmBooking={handleConfirm}
              onRequestCancelBooking={setCancelTarget}
              onCompleteBooking={handleComplete}
              onOpenDetail={setDetailTarget}
              onOpenManualBookingForSlot={(iso, start) =>
                handleOpenManual(iso, start)
              }
            />
          )}

          {activeSection === 'reservas' && (
            <BookingsManagerView
              bookings={bookings}
              onConfirmBooking={handleConfirm}
              onRequestCancelBooking={setCancelTarget}
              onOpenDetail={setDetailTarget}
              onOpenManualBooking={() => handleOpenManual()}
            />
          )}

          {activeSection === 'contactos' && (
            <ContactsDirectoryView
              bookings={bookings}
              onExportCsv={handleExportCsv}
              onOpenDetail={setDetailTarget}
            />
          )}

          {activeSection === 'configuracion' && (
            <ScheduleSettingsView
              scheduleConfig={scheduleConfig}
              onSaveConfig={(cfg) => {
                updateScheduleConfig(cfg);
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ManualBookingModal
        open={manualModalOpen}
        initialIsoDate={manualInitialDate}
        initialStartTime={manualInitialStart}
        onClose={() => setManualModalOpen(false)}
        onCreated={(created) => {
          showToast({
            title: `Reserva manual registrada: ${created.fullName}`,
            description: `Bloque ${created.startTime} – ${created.endTime} (${created.isoDate}) sincronizado con la agenda pública.`,
          });
        }}
      />

      <CancelBookingModal
        booking={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirmCancel={handleCancelConfirmed}
      />

      <BookingDetailModal
        booking={detailTarget}
        onClose={() => setDetailTarget(null)}
        onSaveDetails={handleSaveDetails}
      />
    </div>
  );
}
