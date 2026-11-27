import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  History,
  Mail,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import type { BookingRecord, ContactSummary } from '../../types';
import {
  buildConfirmationMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  deriveContactsFromBookings,
  formatIsoDateLongEs,
  formatIsoDateShortEs,
} from '../../utils/booking';
import { StatusBadge } from './StatusBadge';

interface ContactsDirectoryViewProps {
  bookings: BookingRecord[];
  onExportCsv: () => void;
  onOpenDetail: (booking: BookingRecord) => void;
}

export function ContactsDirectoryView({
  bookings,
  onExportCsv,
  onOpenDetail,
}: ContactsDirectoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<ContactSummary | null>(
    null
  );

  const contacts = useMemo(
    () => deriveContactsFromBookings(bookings),
    [bookings]
  );

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) =>
      `${c.fullName} ${c.phone} ${c.email} ${c.profile}`.toLowerCase().includes(q)
    );
  }, [contacts, searchQuery]);

  const handleCopyPhone = async (contact: ContactSummary) => {
    try {
      await navigator.clipboard.writeText(contact.phone);
      setCopiedId(contact.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback silent if clipboard blocked in sandbox
      setCopiedId(contact.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#7545CF]">
            Personas registradas automáticamente ({contacts.length} contactos únicos)
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#132653] tracking-tight">
            Directorio de contactos
          </h2>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] text-white text-sm font-bold px-4 py-2.5 whitespace-nowrap shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Exportar contactos y citas (.csv)
        </button>
      </div>

      {/* Instant Search */}
      <div className="bg-white rounded-2xl p-4 border border-[#132653]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <label htmlFor="buscar-contactos" className="sr-only">
            Buscar contacto por nombre, número o correo
          </label>
          <Search
            className="w-4 h-4 text-[#132653]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="buscar-contactos"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar instantáneamente por nombre, teléfono o correo..."
            className="w-full rounded-xl border border-[#132653]/18 bg-white pl-10 pr-4 py-2.5 text-sm text-[#132653]"
          />
        </div>
        <p className="text-xs font-bold text-[#132653]/70 tabular-nums">
          Mostrando {filteredContacts.length} de {contacts.length} contactos
        </p>
      </div>

      {/* Contacts Table */}
      <div className="bg-white rounded-2xl border border-[#132653]/12 overflow-hidden">
        {filteredContacts.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-base font-extrabold text-[#132653]">
              {contacts.length === 0
                ? 'Aún no hay contactos registrados'
                : 'No hay contactos que coincidan con tu búsqueda.'}
            </p>
            <p className="text-sm text-[#132653]/75 max-w-md mx-auto">
              {contacts.length === 0
                ? 'Los contactos aparecerán automáticamente cuando alguien agende una orientación.'
                : 'Intenta con otro nombre, teléfono o correo electrónico.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-[#132653] text-white text-xs font-bold">
                  <th scope="col" className="py-3.5 px-4">
                    Nombre completo
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Teléfono / WhatsApp
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Correo electrónico
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Perfil
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-center">
                    Total citas
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Última cita y estado
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-right">
                    Contacto rápido
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132653]/10 text-sm">
                {filteredContacts.map((contact) => {
                  const latestBooking = contact.bookings[0];
                  const isCopied = copiedId === contact.id;
                  const waHref = buildWhatsAppUrl(
                    contact.phone,
                    latestBooking
                      ? buildConfirmationMessage(latestBooking)
                      : `Hola ${contact.fullName}, te escribimos desde Educación Digital.`
                  );
                  const mailHref = buildMailtoUrl(
                    contact.email,
                    'Orientación educativa — Educación Digital',
                    `Hola ${contact.fullName},\n\nTe escribimos desde Educación Digital respecto a tu orientación educativa.`
                  );

                  return (
                    <tr
                      key={contact.id}
                      className="hover:bg-[#F4F0FF]/35 transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <button
                          type="button"
                          onClick={() => setSelectedContact(contact)}
                          className="font-extrabold text-[#132653] hover:text-[#7545CF] text-left cursor-pointer"
                        >
                          {contact.fullName}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedContact(contact)}
                          className="block text-xs font-bold text-[#7545CF] hover:underline mt-0.5 cursor-pointer"
                        >
                          Ver historial ({contact.totalBookings})
                        </button>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap font-bold text-[#132653] tabular-nums">
                        {contact.phone}
                      </td>

                      <td className="py-3.5 px-4 align-top text-[#132653]/85 break-all">
                        {contact.email}
                      </td>

                      <td className="py-3.5 px-4 align-top text-[#132653]/85">
                        {contact.profile}
                      </td>

                      <td className="py-3.5 px-4 align-top text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#F4F0FF] text-[#7545CF] font-extrabold text-xs tabular-nums">
                          {contact.totalBookings}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="text-xs font-bold text-[#132653] mb-1">
                          {formatIsoDateShortEs(contact.lastBookingDate)}
                        </p>
                        <StatusBadge status={contact.lastStatus} compact />
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(contact)}
                            aria-label={`Copiar número de ${contact.fullName}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#132653]/18 bg-white hover:bg-[#F4F0FF] text-[#132653] text-xs font-bold px-2.5 py-1.5 whitespace-nowrap cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#7545CF]" aria-hidden="true" />
                                Copiar
                              </>
                            )}
                          </button>

                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir WhatsApp con ${contact.fullName}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-2.5 py-1.5 whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            WhatsApp
                          </a>

                          <a
                            href={mailHref}
                            aria-label={`Enviar correo a ${contact.fullName}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E6F5FC] hover:bg-[#159DD8]/25 text-[#0B6E99] text-xs font-bold px-2.5 py-1.5 whitespace-nowrap"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                            Correo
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

      {/* Contact History Modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-50 bg-[#132653]/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="historial-contacto-titulo"
          onClick={() => setSelectedContact(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl border border-[#132653]/12 shadow-xl overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#132653]/10 bg-[#F4F0FF]/70 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#7545CF] flex items-center gap-1">
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  Historial completo de citas ({selectedContact.totalBookings})
                </p>
                <h3
                  id="historial-contacto-titulo"
                  className="text-xl font-extrabold text-[#132653] mt-0.5"
                >
                  {selectedContact.fullName}
                </h3>
                <p className="text-xs sm:text-sm text-[#132653]/80 mt-0.5">
                  {selectedContact.profile} ·{' '}
                  <span className="tabular-nums">{selectedContact.phone}</span> ·{' '}
                  {selectedContact.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                aria-label="Cerrar historial de contacto"
                className="w-9 h-9 rounded-xl bg-white border border-[#132653]/15 flex items-center justify-center text-[#132653] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[65vh] overflow-y-auto">
              {selectedContact.bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-[#132653]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F4F0FF]/35"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#132653]">
                        {formatIsoDateLongEs(b.isoDate)}
                      </span>
                      <span className="text-xs font-bold text-[#7545CF] tabular-nums">
                        {b.startTime} – {b.endTime}
                      </span>
                      <StatusBadge status={b.status} compact />
                    </div>
                    <p className="text-xs text-[#132653]/80 mt-1">
                      Tema: <strong>{b.topic}</strong>
                    </p>
                    {b.comment && (
                      <p className="text-xs text-[#132653]/75 mt-1">
                        “{b.comment}”
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContact(null);
                      onOpenDetail(b);
                    }}
                    className="self-start sm:self-center rounded-xl bg-white hover:bg-[#7545CF] hover:text-white border border-[#132653]/18 text-[#132653] text-xs font-bold px-3 py-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Ver ficha
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
