import { CheckCircle2, Clock, Flag, XCircle } from 'lucide-react';
import type { BookingStatus } from '../../types';

interface StatusBadgeProps {
  status: BookingStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  BookingStatus,
  { bg: string; text: string; border: string }
> = {
  Pendiente: {
    bg: 'bg-[#FFCA43]/30',
    text: 'text-[#132653]',
    border: 'border-[#D49B0E]/45',
  },
  Confirmada: {
    bg: 'bg-[#E6F5FC]',
    text: 'text-[#0B6E99]',
    border: 'border-[#159DD8]/40',
  },
  Completada: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-300',
  },
  Cancelada: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-300',
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-bold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${style.bg} ${style.text} ${style.border}`}
    >
      {status === 'Pendiente' && <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {status === 'Confirmada' && (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'Completada' && <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {status === 'Cancelada' && <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}
